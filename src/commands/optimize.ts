import fs from 'node:fs/promises';
import path from 'node:path';
import { ensureCli } from '../cli-manager/downloader.js';
import {
  computeOptimizationConfigHash,
  loadConfig,
  resolveEffectiveOptimization,
} from '../config/loader.js';
import {
  ensureOriginalBackup,
  getBackupRelPath,
  hasValidBackup,
} from '../core/backup.js';
import { getStagedImagePaths, gitAddFiles, isGitRepo } from '../core/git.js';
import { sha256File } from '../core/hash.js';
import {
  buildManifestIndex,
  findEntryForDiskPath,
  loadManifest,
  saveManifest,
} from '../core/manifest.js';
import {
  inspectImagesWithImgopt,
  runImgoptBatch,
} from '../core/runner.js';
import { scanProjectImages, type ScannedImageFile } from '../core/scanner.js';
import type {
  BudgetViolation,
  ImgoptConfig,
  ManifestEntry,
  OptimizationOptions,
  OptimizeFileResult,
  OptimizeRunReport,
} from '../types.js';
import { atomicCopyFile } from '../utils/fs.js';
import { computeSavings } from '../utils/format.js';
import { resolveInsideRoot } from '../utils/path.js';

export interface OptimizeCommandOptions {
  projectRoot?: string;
  configPath?: string;
  dryRun?: boolean;
  staged?: boolean;
  force?: boolean;
  reprocessOnConfigChange?: boolean;
  updateCli?: boolean;
  cliVersion?: string;
  concurrency?: number;
}

interface PendingTask {
  scanned: ScannedImageFile;
  diskSha256: string;
  effectiveOpt: OptimizationOptions;
  configHash: string;
  existingEntry?: ManifestEntry;
  sourceFileToOptimize: string;
  isReoptimizeFromBackup: boolean;
  originalSha256: string;
  originalBytes: number;
  canonicalSourcePath: string;
}

export async function optimizeProject(
  options: OptimizeCommandOptions = {},
): Promise<OptimizeRunReport> {
  const startMs = Date.now();
  const dryRun = Boolean(options.dryRun);
  const { projectRoot, config } = await loadConfig(
    options.projectRoot,
    options.configPath,
  );

  let stagedFilter: Set<string> | undefined;
  if (options.staged) {
    if (!(await isGitRepo(projectRoot))) {
      throw new Error('--staged requires running inside a Git repository');
    }
    stagedFilter = await getStagedImagePaths(projectRoot);
    if (stagedFilter.size === 0) {
      return {
        summary: {
          totalScanned: 0,
          optimized: 0,
          reoptimizedFromBackup: 0,
          skippedCached: 0,
          skippedSmall: 0,
          skippedNoSavings: 0,
          skippedConfigChangedNoBackup: 0,
          failed: 0,
          originalBytes: 0,
          optimizedBytes: 0,
          savedBytes: 0,
          savedPercent: 0,
          elapsedMs: Date.now() - startMs,
          dryRun,
          cliVersion: config.cli.version,
        },
        items: [],
        budgetWarnings: [],
      };
    }
  }

  const scannedFiles = await scanProjectImages(
    projectRoot,
    config,
    stagedFilter,
  );

  const cliInfo = await ensureCli({
    cliConfig: config.cli,
    forceUpdate: options.updateCli,
    versionOverride: options.cliVersion,
  });

  if (scannedFiles.length === 0) {
    return {
      summary: {
        totalScanned: 0,
        optimized: 0,
        reoptimizedFromBackup: 0,
        skippedCached: 0,
        skippedSmall: 0,
        skippedNoSavings: 0,
        skippedConfigChangedNoBackup: 0,
        failed: 0,
        originalBytes: 0,
        optimizedBytes: 0,
        savedBytes: 0,
        savedPercent: 0,
        elapsedMs: Date.now() - startMs,
        dryRun,
        cliVersion: cliInfo.tag,
      },
      items: [],
      budgetWarnings: [],
    };
  }

  const manifest = await loadManifest(projectRoot, config.manifest);
  const index = buildManifestIndex(manifest);
  const results: OptimizeFileResult[] = [];
  const pendingByConfigHash = new Map<
    string,
    { opt: OptimizationOptions; tasks: PendingTask[] }
  >();
  const finalDiskPathsForBudget: string[] = [];

  let manifestDirty = false;
  const filesToStage: string[] = [];

  for (const file of scannedFiles) {
    const diskSha256 = await sha256File(file.absPath);
    const existingEntry = findEntryForDiskPath(index, file.relPath);
    const effectiveOpt = resolveEffectiveOptimization(config, file.relPath);
    if (options.concurrency !== undefined) {
      effectiveOpt.concurrency = options.concurrency;
    }
    const configHash = computeOptimizationConfigHash(effectiveOpt);

    // Branch 1 & 3: Disk file matches previously recorded optimized file hash
    if (existingEntry && existingEntry.optimizedSha256 === diskSha256) {
      if (!options.force && existingEntry.configHash === configHash) {
        results.push({
          sourcePath: existingEntry.sourcePath,
          outputPath: existingEntry.outputPath,
          status: 'skipped-cached',
          originalBytes: existingEntry.originalBytes,
          optimizedBytes: file.byteSize,
          savedBytes: Math.max(0, existingEntry.originalBytes - file.byteSize),
          savedPercent:
            existingEntry.originalBytes > 0
              ? ((existingEntry.originalBytes - file.byteSize) /
                  existingEntry.originalBytes) *
                100
              : 0,
          format: existingEntry.format,
          qualityScore: existingEntry.qualityScore,
          backupPath: existingEntry.backupPath,
        });
        finalDiskPathsForBudget.push(file.absPath);
        continue;
      }

      // Config changed (or --force): prefer lossless original backup
      const backupRel =
        existingEntry.backupPath ??
        getBackupRelPath(config.backup.dir, existingEntry.sourcePath);
      const backupCheck = await hasValidBackup({
        projectRoot,
        backupRelPath: config.backup.enabled ? backupRel : undefined,
        expectedSha256: existingEntry.originalSha256,
      });

      if (backupCheck.exists && backupCheck.absPath) {
        const backupStat = await fs.stat(backupCheck.absPath);
        const group = pendingByConfigHash.get(configHash) ?? {
          opt: effectiveOpt,
          tasks: [],
        };
        group.tasks.push({
          scanned: file,
          diskSha256,
          effectiveOpt,
          configHash,
          existingEntry,
          sourceFileToOptimize: backupCheck.absPath,
          isReoptimizeFromBackup: true,
          originalSha256: existingEntry.originalSha256,
          originalBytes: backupStat.size,
          canonicalSourcePath: existingEntry.sourcePath,
        });
        pendingByConfigHash.set(configHash, group);
        continue;
      }

      if (!options.force && !options.reprocessOnConfigChange) {
        results.push({
          sourcePath: existingEntry.sourcePath,
          outputPath: existingEntry.outputPath,
          status: 'skipped-config-changed-no-backup',
          originalBytes: existingEntry.originalBytes,
          optimizedBytes: file.byteSize,
          savedBytes: Math.max(0, existingEntry.originalBytes - file.byteSize),
          savedPercent: 0,
          format: existingEntry.format,
          qualityScore: existingEntry.qualityScore,
          backupPath: existingEntry.backupPath,
        });
        finalDiskPathsForBudget.push(file.absPath);
        continue;
      }
    }

    // Branch 2: New file or user replaced image on disk
    if (file.byteSize < effectiveOpt.minBytes && !options.force) {
      results.push({
        sourcePath: file.relPath,
        outputPath: file.relPath,
        status: 'skipped-small',
        originalBytes: file.byteSize,
        optimizedBytes: file.byteSize,
        savedBytes: 0,
        savedPercent: 0,
      });
      finalDiskPathsForBudget.push(file.absPath);
      continue;
    }

    const group = pendingByConfigHash.get(configHash) ?? {
      opt: effectiveOpt,
      tasks: [],
    };
    group.tasks.push({
      scanned: file,
      diskSha256,
      effectiveOpt,
      configHash,
      existingEntry,
      sourceFileToOptimize: file.absPath,
      isReoptimizeFromBackup: false,
      originalSha256: diskSha256,
      originalBytes: file.byteSize,
      canonicalSourcePath: file.relPath,
    });
    pendingByConfigHash.set(configHash, group);
  }

  for (const [, group] of pendingByConfigHash) {
    const taskByRel = new Map<string, PendingTask>();
    const batchTasks = group.tasks.map((task) => {
      // Use canonicalSourcePath as relative path inside staging when reoptimizing from backup
      const batchRelPath = task.isReoptimizeFromBackup
        ? task.canonicalSourcePath
        : task.scanned.relPath;
      taskByRel.set(batchRelPath, task);
      return {
        relPath: batchRelPath,
        sourceFileToOptimize: task.sourceFileToOptimize,
      };
    });

    await runImgoptBatch({
      binPath: cliInfo.binPath,
      tasks: batchTasks,
      optimization: group.opt,
      onEachStagedResult: async (outcomes) => {
        for (const outcome of outcomes) {
          const task = taskByRel.get(outcome.relPath);
          if (!task) continue;

          if (outcome.error || !outcome.stagedOutputPath) {
            results.push({
              sourcePath: task.canonicalSourcePath,
              outputPath: task.scanned.relPath,
              status: 'failed',
              originalBytes: task.originalBytes,
              optimizedBytes: task.scanned.byteSize,
              savedBytes: 0,
              savedPercent: 0,
              error: outcome.error ?? 'Unknown optimization error',
            });
            continue;
          }

          const stagedStat = await fs.stat(outcome.stagedOutputPath);
          const optimizedBytes = stagedStat.size;
          const formatChanged =
            outcome.projectOutputRelPath !== task.scanned.relPath;
          const { savedBytes, savedPercent } = computeSavings(
            task.originalBytes,
            optimizedBytes,
          );

          // Check whether optimization actually saved enough bytes
          const shouldRejectSmallSavings =
            !task.isReoptimizeFromBackup &&
            !formatChanged &&
            (optimizedBytes >= task.scanned.byteSize ||
              savedPercent < task.effectiveOpt.minSavingsPercent);

          if (shouldRejectSmallSavings) {
            if (!dryRun) {
              manifest.entries[task.canonicalSourcePath] = {
                sourcePath: task.canonicalSourcePath,
                outputPath: task.scanned.relPath,
                originalSha256: task.originalSha256,
                optimizedSha256: task.diskSha256,
                configHash: task.configHash,
                originalBytes: task.originalBytes,
                optimizedBytes: task.scanned.byteSize,
                format: outcome.format,
                qualityScore: outcome.qualityScore,
                backupPath: task.existingEntry?.backupPath,
                status: 'unchanged',
                cliVersion: cliInfo.tag,
                updatedAt: new Date().toISOString(),
              };
              manifestDirty = true;
            }
            results.push({
              sourcePath: task.canonicalSourcePath,
              outputPath: task.scanned.relPath,
              status: 'skipped-no-savings',
              originalBytes: task.originalBytes,
              optimizedBytes: task.scanned.byteSize,
              savedBytes: 0,
              savedPercent: 0,
              format: outcome.format,
              qualityScore: outcome.qualityScore,
            });
            finalDiskPathsForBudget.push(task.scanned.absPath);
            continue;
          }

          const destRelPath = outcome.projectOutputRelPath;
          const destAbsPath = resolveInsideRoot(projectRoot, destRelPath);
          let backupRelPath = task.existingEntry?.backupPath;

          if (!dryRun) {
            if (config.backup.enabled && !task.isReoptimizeFromBackup) {
              backupRelPath = await ensureOriginalBackup({
                projectRoot,
                backupConfig: config.backup,
                sourceRelPath: task.canonicalSourcePath,
                sourceAbsPath: task.scanned.absPath,
                isNewSourceVersion: true,
              });
              if (backupRelPath) {
                filesToStage.push(backupRelPath);
              }
            }

            await atomicCopyFile(outcome.stagedOutputPath, destAbsPath);
            if (
              formatChanged &&
              task.effectiveOpt.removeSourceOnFormatChange &&
              task.scanned.absPath !== destAbsPath
            ) {
              await fs.rm(task.scanned.absPath, { force: true });
              filesToStage.push(task.scanned.relPath);
            }

            const optimizedSha256 = await sha256File(destAbsPath);
            if (
              task.existingEntry &&
              task.existingEntry.sourcePath !== task.canonicalSourcePath
            ) {
              delete manifest.entries[task.existingEntry.sourcePath];
            }
            manifest.entries[task.canonicalSourcePath] = {
              sourcePath: task.canonicalSourcePath,
              outputPath: destRelPath,
              originalSha256: task.originalSha256,
              optimizedSha256,
              configHash: task.configHash,
              originalBytes: task.originalBytes,
              optimizedBytes,
              format: outcome.format,
              qualityScore: outcome.qualityScore,
              backupPath: backupRelPath,
              status: 'optimized',
              cliVersion: cliInfo.tag,
              updatedAt: new Date().toISOString(),
            };
            manifestDirty = true;
            filesToStage.push(destRelPath);
            finalDiskPathsForBudget.push(destAbsPath);
          }

          results.push({
            sourcePath: task.canonicalSourcePath,
            outputPath: destRelPath,
            status: task.isReoptimizeFromBackup
              ? 'reoptimized-from-backup'
              : 'optimized',
            originalBytes: task.originalBytes,
            optimizedBytes,
            savedBytes,
            savedPercent,
            format: outcome.format,
            qualityScore: outcome.qualityScore,
            backupPath: backupRelPath,
          });
        }
      },
    });
  }

  if (manifestDirty && !dryRun) {
    await saveManifest(projectRoot, config.manifest, manifest);
    filesToStage.push(config.manifest);
  }

  if (options.staged && !dryRun && filesToStage.length > 0) {
    await gitAddFiles(projectRoot, [...new Set(filesToStage)]);
  }

  const budgetWarnings = await evaluateBudgets(
    config,
    cliInfo.binPath,
    projectRoot,
    dryRun ? [] : finalDiskPathsForBudget,
    results,
  );

  results.sort((a, b) => a.sourcePath.localeCompare(b.sourcePath));

  let optimized = 0;
  let reoptimizedFromBackup = 0;
  let skippedCached = 0;
  let skippedSmall = 0;
  let skippedNoSavings = 0;
  let skippedConfigChangedNoBackup = 0;
  let failed = 0;
  let totalOriginalBytes = 0;
  let totalOptimizedBytes = 0;

  for (const item of results) {
    totalOriginalBytes += item.originalBytes;
    totalOptimizedBytes += item.optimizedBytes;
    switch (item.status) {
      case 'optimized':
        optimized += 1;
        break;
      case 'reoptimized-from-backup':
        reoptimizedFromBackup += 1;
        break;
      case 'skipped-cached':
        skippedCached += 1;
        break;
      case 'skipped-small':
        skippedSmall += 1;
        break;
      case 'skipped-no-savings':
        skippedNoSavings += 1;
        break;
      case 'skipped-config-changed-no-backup':
        skippedConfigChangedNoBackup += 1;
        break;
      case 'failed':
        failed += 1;
        break;
    }
  }

  const { savedBytes, savedPercent } = computeSavings(
    totalOriginalBytes,
    totalOptimizedBytes,
  );

  return {
    summary: {
      totalScanned: scannedFiles.length,
      optimized,
      reoptimizedFromBackup,
      skippedCached,
      skippedSmall,
      skippedNoSavings,
      skippedConfigChangedNoBackup,
      failed,
      originalBytes: totalOriginalBytes,
      optimizedBytes: totalOptimizedBytes,
      savedBytes,
      savedPercent,
      elapsedMs: Date.now() - startMs,
      dryRun,
      cliVersion: cliInfo.tag,
    },
    items: results,
    budgetWarnings,
  };
}

export async function evaluateBudgets(
  config: ImgoptConfig,
  binPath: string | null,
  projectRoot: string,
  diskAbsPaths: string[],
  results?: OptimizeFileResult[],
): Promise<BudgetViolation[]> {
  const budgets = config.budgets;
  if (!budgets) return [];

  const violations: BudgetViolation[] = [];

  if (budgets.maxFileSizeKb !== undefined) {
    const limitBytes = budgets.maxFileSizeKb * 1024;
    if (results) {
      for (const item of results) {
        if (item.status !== 'failed' && item.optimizedBytes > limitBytes) {
          violations.push({
            path: item.outputPath,
            rule: 'maxFileSizeKb',
            actual: Number((item.optimizedBytes / 1024).toFixed(1)),
            limit: budgets.maxFileSizeKb,
          });
        }
      }
    } else {
      for (const absPath of diskAbsPaths) {
        try {
          const stat = await fs.stat(absPath);
          if (stat.size > limitBytes) {
            violations.push({
              path: path.relative(projectRoot, absPath).split(path.sep).join('/'),
              rule: 'maxFileSizeKb',
              actual: Number((stat.size / 1024).toFixed(1)),
              limit: budgets.maxFileSizeKb,
            });
          }
        } catch {
          // Ignore missing
        }
      }
    }
  }

  if (
    binPath &&
    (budgets.maxWidth !== undefined || budgets.maxHeight !== undefined) &&
    diskAbsPaths.length > 0
  ) {
    const inspected = await inspectImagesWithImgopt(binPath, diskAbsPaths);
    for (const [absPath, info] of inspected) {
      const rel = path.relative(projectRoot, absPath).split(path.sep).join('/');
      if (
        budgets.maxWidth !== undefined &&
        info.dimensions &&
        info.dimensions.width > budgets.maxWidth
      ) {
        violations.push({
          path: rel,
          rule: 'maxWidth',
          actual: info.dimensions.width,
          limit: budgets.maxWidth,
        });
      }
      if (
        budgets.maxHeight !== undefined &&
        info.dimensions &&
        info.dimensions.height > budgets.maxHeight
      ) {
        violations.push({
          path: rel,
          rule: 'maxHeight',
          actual: info.dimensions.height,
          limit: budgets.maxHeight,
        });
      }
    }
  }

  return violations;
}
