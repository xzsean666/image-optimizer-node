import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import type { OptimizationOptions } from '../types.js';
import { toPosixPath } from '../utils/path.js';

const execFileAsync = promisify(execFile);

export interface ImgoptRunResultItem {
  path: string;
  status: 'optimized' | 'skipped' | 'failed';
  source_sha256?: string;
  source_bytes: number;
  optimized_bytes?: number;
  format?: string;
  quality_score?: number;
  error?: string;
}

export interface ImgoptRunResultJson {
  version: number;
  summary: {
    total_files: number;
    optimized_files: number;
    skipped_files: number;
    failed_files: number;
    original_bytes: number;
    optimized_bytes: number;
    saved_bytes: number;
    saved_ratio: number;
    elapsed_millis: number;
  };
  items: ImgoptRunResultItem[];
}

export interface ImgoptInspectEntry {
  path: string;
  format?: string;
  dimensions?: {
    width: number;
    height: number;
    pixel_count: number;
  };
  byte_size?: number;
  error?: string;
}

export interface BatchOptimizeTask {
  relPath: string;
  sourceFileToOptimize: string;
}

export interface BatchOptimizeOutcome {
  relPath: string;
  projectOutputRelPath: string;
  stagedOutputPath: string;
  format: string;
  originalBytes: number;
  optimizedBytes: number;
  qualityScore?: number;
  error?: string;
}

export function buildOptimizeCliArgs(
  inputDir: string,
  outputDir: string,
  reportJsonPath: string,
  opt: OptimizationOptions,
): string[] {
  const args: string[] = [
    'optimize',
    inputDir,
    '--output',
    outputDir,
    '--format',
    opt.format,
    '--preset',
    opt.preset,
    '--json',
    reportJsonPath,
    '--quiet',
  ];

  if (opt.quality !== undefined) {
    args.push('--quality', String(opt.quality));
  }
  if (opt.effort !== undefined) {
    args.push('--effort', String(opt.effort));
  }
  if (opt.preserveMetadata) {
    args.push('--preserve-metadata');
  } else if (opt.preserveIcc) {
    args.push('--preserve-icc');
  }
  if (!opt.convertToSrgb) {
    args.push('--no-srgb-convert');
  }
  if (opt.resize) {
    if (opt.resize.maxWidth !== undefined) {
      args.push('--resize-width', String(opt.resize.maxWidth));
    }
    if (opt.resize.maxHeight !== undefined) {
      args.push('--resize-height', String(opt.resize.maxHeight));
    }
    if (opt.resize.mode) {
      args.push('--resize-mode', opt.resize.mode);
    }
  }
  if (opt.concurrency !== undefined) {
    args.push('--concurrency', String(opt.concurrency));
  }

  return args;
}

function formatToExtension(format: string, fallbackExt: string): string {
  switch (format.toLowerCase()) {
    case 'jpeg':
    case 'jpg':
      return '.jpg';
    case 'png':
      return '.png';
    case 'webp':
      return '.webp';
    case 'avif':
      return '.avif';
    case 'gif':
      return '.gif';
    default:
      return fallbackExt;
  }
}

function extensionToCanonicalFormat(ext: string): string {
  const lower = ext.toLowerCase();
  if (lower === '.jpg' || lower === '.jpeg') return 'jpeg';
  if (lower === '.png') return 'png';
  if (lower === '.webp') return 'webp';
  if (lower === '.avif') return 'avif';
  if (lower === '.gif') return 'gif';
  return lower.replace(/^\./, '');
}

/**
 * Partition tasks so no single batch has two files sharing the same dir+stem
 * when output format conversion might collapse extensions (e.g. a.png + a.jpg -> a.webp).
 */
export function partitionCollisionSafeBatches(
  tasks: BatchOptimizeTask[],
  formatPolicy: OptimizationOptions['format'],
): BatchOptimizeTask[][] {
  if (formatPolicy === 'preserve') {
    return tasks.length > 0 ? [tasks] : [];
  }

  const batches: BatchOptimizeTask[][] = [];
  const usedStemsPerBatch: Array<Set<string>> = [];

  for (const task of tasks) {
    const parsed = path.posix.parse(task.relPath);
    const stemKey = `${parsed.dir}/${parsed.name}`.toLowerCase();

    let placed = false;
    for (let i = 0; i < batches.length; i += 1) {
      if (!usedStemsPerBatch[i].has(stemKey)) {
        usedStemsPerBatch[i].add(stemKey);
        batches[i].push(task);
        placed = true;
        break;
      }
    }
    if (!placed) {
      batches.push([task]);
      usedStemsPerBatch.push(new Set([stemKey]));
    }
  }

  return batches;
}

export async function runImgoptBatch(options: {
  binPath: string;
  tasks: BatchOptimizeTask[];
  optimization: OptimizationOptions;
  onEachStagedResult: (outcomes: BatchOptimizeOutcome[]) => Promise<void>;
}): Promise<void> {
  const batches = partitionCollisionSafeBatches(
    options.tasks,
    options.optimization.format,
  );

  for (const batch of batches) {
    const workDir = await fs.mkdtemp(
      path.join(os.tmpdir(), `imgopt-node-${crypto.randomUUID().slice(0, 8)}-`),
    );
    const inputDir = path.join(workDir, 'in');
    const outputDir = path.join(workDir, 'out');
    const reportPath = path.join(workDir, 'report.json');

    try {
      await fs.mkdir(inputDir, { recursive: true });
      await fs.mkdir(outputDir, { recursive: true });

      const stagedMap = new Map<string, BatchOptimizeTask>();
      for (const task of batch) {
        const stagedIn = path.join(inputDir, task.relPath);
        await fs.mkdir(path.dirname(stagedIn), { recursive: true });
        await fs.copyFile(task.sourceFileToOptimize, stagedIn);
        stagedMap.set(toPosixPath(path.resolve(stagedIn)), task);
      }

      const cliArgs = buildOptimizeCliArgs(
        inputDir,
        outputDir,
        reportPath,
        options.optimization,
      );

      let cliError: Error | null = null;
      try {
        await execFileAsync(options.binPath, cliArgs, {
          maxBuffer: 20 * 1024 * 1024,
        });
      } catch (err) {
        cliError = err instanceof Error ? err : new Error(String(err));
      }

      let parsedReport: ImgoptRunResultJson | null = null;
      try {
        const raw = await fs.readFile(reportPath, 'utf8');
        parsedReport = JSON.parse(raw) as ImgoptRunResultJson;
      } catch {
        parsedReport = null;
      }

      if (!parsedReport) {
        throw (
          cliError ??
          new Error('imgopt did not produce a readable JSON report')
        );
      }

      const outcomes: BatchOptimizeOutcome[] = [];
      const resolvedInputDir = toPosixPath(path.resolve(inputDir));
      for (const item of parsedReport.items) {
        const resolvedItemPath = toPosixPath(path.resolve(item.path));
        const task =
          stagedMap.get(resolvedItemPath) ??
          (() => {
            const relFromIn = toPosixPath(
              path.relative(resolvedInputDir, resolvedItemPath),
            );
            return batch.find((b) => b.relPath === relFromIn);
          })();
        if (!task) continue;

        if (item.status === 'failed' || !item.format) {
          outcomes.push({
            relPath: task.relPath,
            projectOutputRelPath: task.relPath,
            stagedOutputPath: '',
            format: item.format ?? 'unknown',
            originalBytes: item.source_bytes,
            optimizedBytes: item.source_bytes,
            error: item.error ?? 'Optimization failed',
          });
          continue;
        }

        const origParsed = path.posix.parse(task.relPath);
        const imgoptExt = formatToExtension(item.format, origParsed.ext);
        const relStagedOut = path.posix.join(
          origParsed.dir,
          `${origParsed.name}${imgoptExt}`,
        );
        const stagedOutAbs = path.join(outputDir, relStagedOut);

        const sameFormatAsSource =
          extensionToCanonicalFormat(origParsed.ext) ===
          item.format.toLowerCase();
        const projectOutputRelPath =
          options.optimization.format === 'preserve' || sameFormatAsSource
            ? task.relPath
            : relStagedOut;

        outcomes.push({
          relPath: task.relPath,
          projectOutputRelPath,
          stagedOutputPath: stagedOutAbs,
          format: item.format,
          originalBytes: item.source_bytes,
          optimizedBytes: item.optimized_bytes ?? item.source_bytes,
          qualityScore: item.quality_score,
        });
      }

      await options.onEachStagedResult(outcomes);
    } finally {
      await fs.rm(workDir, { recursive: true, force: true }).catch(() => {});
    }
  }
}

export async function inspectImagesWithImgopt(
  binPath: string,
  absPaths: string[],
): Promise<Map<string, ImgoptInspectEntry>> {
  const resultMap = new Map<string, ImgoptInspectEntry>();
  for (const absPath of absPaths) {
    try {
      const { stdout } = await execFileAsync(
        binPath,
        ['inspect', absPath, '--json'],
        { maxBuffer: 5 * 1024 * 1024 },
      );
      const parsed = JSON.parse(stdout) as
        | ImgoptInspectEntry
        | ImgoptInspectEntry[];
      if (Array.isArray(parsed)) {
        for (const entry of parsed) {
          if (entry?.path) {
            resultMap.set(path.resolve(entry.path), entry);
          }
        }
      } else if (parsed?.path) {
        resultMap.set(path.resolve(parsed.path), parsed);
      }
    } catch {
      // Ignore individual inspect errors
    }
  }
  return resultMap;
}
