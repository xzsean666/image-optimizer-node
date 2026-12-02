import { ensureCli } from '../cli-manager/downloader.js';
import {
  computeOptimizationConfigHash,
  loadConfig,
  resolveEffectiveOptimization,
} from '../config/loader.js';
import { getBackupRelPath, hasValidBackup } from '../core/backup.js';
import { sha256File } from '../core/hash.js';
import {
  buildManifestIndex,
  findEntryForDiskPath,
  loadManifest,
} from '../core/manifest.js';
import { scanProjectImages } from '../core/scanner.js';
import type { CheckPendingItem, CheckResult } from '../types.js';
import { evaluateBudgets } from './optimize.js';

export interface CheckCommandOptions {
  projectRoot?: string;
  configPath?: string;
  checkDimensions?: boolean;
}

export async function checkProject(
  options: CheckCommandOptions = {},
): Promise<CheckResult> {
  const { projectRoot, config } = await loadConfig(
    options.projectRoot,
    options.configPath,
  );
  const scanned = await scanProjectImages(projectRoot, config);
  const manifest = await loadManifest(projectRoot, config.manifest);
  const index = buildManifestIndex(manifest);

  const pending: CheckPendingItem[] = [];
  let upToDate = 0;

  for (const file of scanned) {
    const effectiveOpt = resolveEffectiveOptimization(config, file.relPath);
    if (file.byteSize < effectiveOpt.minBytes) {
      upToDate += 1;
      continue;
    }

    const diskSha = await sha256File(file.absPath);
    const entry = findEntryForDiskPath(index, file.relPath);
    const configHash = computeOptimizationConfigHash(effectiveOpt);

    if (entry && entry.optimizedSha256 === diskSha) {
      if (entry.configHash === configHash) {
        upToDate += 1;
        continue;
      }
      const backupCheck = await hasValidBackup({
        projectRoot,
        backupRelPath: config.backup.enabled
          ? (entry.backupPath ??
              getBackupRelPath(config.backup.dir, entry.sourcePath))
          : undefined,
        expectedSha256: entry.originalSha256,
      });
      if (backupCheck.exists) {
        pending.push({
          path: file.relPath,
          reason: 'config-changed-with-backup',
          bytes: file.byteSize,
        });
      } else {
        // Without backup, do not flag already-optimized images for lossy re-encoding
        upToDate += 1;
      }
      continue;
    }

    pending.push({
      path: file.relPath,
      reason: 'new-or-modified',
      bytes: file.byteSize,
    });
  }

  let binPath: string | null = null;
  const needsDimensionInspect = Boolean(
    config.budgets &&
      (config.budgets.maxWidth !== undefined ||
        config.budgets.maxHeight !== undefined),
  );
  if (needsDimensionInspect || options.checkDimensions) {
    try {
      const cliInfo = await ensureCli({ cliConfig: config.cli });
      binPath = cliInfo.binPath;
    } catch {
      binPath = null;
    }
  }

  const budgetViolations = await evaluateBudgets(
    config,
    binPath,
    projectRoot,
    scanned.map((s) => s.absPath),
  );

  return {
    ok: pending.length === 0 && budgetViolations.length === 0,
    totalScanned: scanned.length,
    upToDate,
    pending,
    budgetViolations,
  };
}
