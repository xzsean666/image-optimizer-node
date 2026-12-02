import crypto from 'node:crypto';
import path from 'node:path';
import picomatch from 'picomatch';
import {
  CONFIG_FILENAMES,
  DEFAULT_BACKUP_CONFIG,
  DEFAULT_CLI_CONFIG,
  DEFAULT_CONFIG_FILENAME,
  DEFAULT_EXCLUDE_GLOBS,
  DEFAULT_INCLUDE_GLOBS,
  DEFAULT_MANIFEST_PATH,
  DEFAULT_OPTIMIZATION_OPTIONS,
} from '../constants.js';
import type {
  BackupStrategy,
  FormatPolicy,
  ImgoptConfig,
  OptimizationOptions,
  PresetName,
  ResizeMode,
  TargetConfig,
  UserImgoptConfig,
} from '../types.js';
import { fileExists, readJsonFile, writeJsonAtomic } from '../utils/fs.js';
import { normalizeRelativePosix, toPosixPath } from '../utils/path.js';

const VALID_PRESETS = new Set<PresetName>(['balanced', 'maximum', 'aggressive']);
const VALID_FORMATS = new Set<FormatPolicy>([
  'preserve',
  'webp',
  'avif',
  'auto',
  'jpeg',
  'png',
  'gif',
  'force-webp',
  'force-avif',
]);
const VALID_RESIZE_MODES = new Set<ResizeMode>([
  'scale-down',
  'contain',
  'cover',
  'exact',
]);
const VALID_BACKUP_STRATEGIES = new Set<BackupStrategy>([
  'preserve-first',
  'keep-initial',
]);

export interface LoadedConfigResult {
  configPath: string;
  projectRoot: string;
  config: ImgoptConfig;
}

export async function findConfigPath(
  projectRoot: string,
  explicitPath?: string,
): Promise<string> {
  if (explicitPath) {
    const resolved = path.resolve(projectRoot, explicitPath);
    if (!(await fileExists(resolved))) {
      throw new Error(`Configuration file not found: ${resolved}`);
    }
    return resolved;
  }

  for (const candidate of CONFIG_FILENAMES) {
    const resolved = path.join(projectRoot, candidate);
    if (await fileExists(resolved)) {
      return resolved;
    }
  }

  throw new Error(
    `No configuration file found in ${projectRoot} (expected ${DEFAULT_CONFIG_FILENAME}). Run "imgopt-node init" first.`,
  );
}

function validateOptimizationFields(
  opt: Partial<OptimizationOptions>,
  label: string,
): void {
  if (opt.preset !== undefined && !VALID_PRESETS.has(opt.preset)) {
    throw new Error(
      `Invalid ${label}.preset "${String(opt.preset)}"; expected balanced | maximum | aggressive`,
    );
  }
  if (
    opt.quality !== undefined &&
    (typeof opt.quality !== 'number' ||
      !Number.isFinite(opt.quality) ||
      opt.quality < 0 ||
      opt.quality > 1)
  ) {
    throw new Error(
      `Invalid ${label}.quality "${String(opt.quality)}"; expected a number between 0.0 and 1.0`,
    );
  }
  if (
    opt.effort !== undefined &&
    (typeof opt.effort !== 'number' ||
      !Number.isInteger(opt.effort) ||
      opt.effort < 1 ||
      opt.effort > 6)
  ) {
    throw new Error(
      `Invalid ${label}.effort "${String(opt.effort)}"; expected an integer between 1 and 6`,
    );
  }
  if (opt.format !== undefined && !VALID_FORMATS.has(opt.format)) {
    throw new Error(
      `Invalid ${label}.format "${String(opt.format)}"; unsupported format policy`,
    );
  }
  if (opt.resize !== undefined) {
    const { maxWidth, maxHeight, mode } = opt.resize;
    if (
      maxWidth !== undefined &&
      (!Number.isInteger(maxWidth) || maxWidth <= 0)
    ) {
      throw new Error(
        `Invalid ${label}.resize.maxWidth "${String(maxWidth)}"; expected positive integer`,
      );
    }
    if (
      maxHeight !== undefined &&
      (!Number.isInteger(maxHeight) || maxHeight <= 0)
    ) {
      throw new Error(
        `Invalid ${label}.resize.maxHeight "${String(maxHeight)}"; expected positive integer`,
      );
    }
    if (mode !== undefined && !VALID_RESIZE_MODES.has(mode)) {
      throw new Error(
        `Invalid ${label}.resize.mode "${String(mode)}"; expected scale-down | contain | cover | exact`,
      );
    }
  }
  if (
    opt.minBytes !== undefined &&
    (typeof opt.minBytes !== 'number' || opt.minBytes < 0)
  ) {
    throw new Error(
      `Invalid ${label}.minBytes "${String(opt.minBytes)}"; expected >= 0`,
    );
  }
  if (
    opt.minSavingsPercent !== undefined &&
    (typeof opt.minSavingsPercent !== 'number' ||
      opt.minSavingsPercent < 0 ||
      opt.minSavingsPercent > 100)
  ) {
    throw new Error(
      `Invalid ${label}.minSavingsPercent "${String(opt.minSavingsPercent)}"; expected 0..100`,
    );
  }
}

export function normalizeConfig(
  raw: UserImgoptConfig,
  projectRoot: string,
): ImgoptConfig {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Configuration must be a JSON object');
  }
  if (raw.version !== undefined && raw.version !== 1) {
    throw new Error(`Unsupported configuration version: ${String(raw.version)}`);
  }
  if (!Array.isArray(raw.targets) || raw.targets.length === 0) {
    throw new Error(
      'Configuration must include at least one directory in "targets"',
    );
  }

  const normalizedTargets: TargetConfig[] = raw.targets.map((target, index) => {
    if (!target || typeof target.dir !== 'string' || !target.dir.trim()) {
      throw new Error(`targets[${index}].dir must be a non-empty string`);
    }
    const relDir = normalizeRelativePosix(projectRoot, target.dir.trim());
    return {
      dir: relDir || '.',
      include:
        Array.isArray(target.include) && target.include.length > 0
          ? target.include
          : [...DEFAULT_INCLUDE_GLOBS],
      exclude: Array.isArray(target.exclude)
        ? target.exclude
        : [...DEFAULT_EXCLUDE_GLOBS],
    };
  });

  const backupRaw = raw.backup ?? {};
  const backupDirRaw =
    backupRaw.dir !== undefined ? backupRaw.dir.trim() : DEFAULT_BACKUP_CONFIG.dir;
  if (!backupDirRaw) {
    throw new Error('backup.dir must not be empty');
  }
  const normalizedBackupDir = normalizeRelativePosix(projectRoot, backupDirRaw);
  if (!normalizedBackupDir || normalizedBackupDir === '.') {
    throw new Error('backup.dir must not be the project root directory');
  }
  const backupStrategy =
    backupRaw.strategy ?? DEFAULT_BACKUP_CONFIG.strategy;
  if (!VALID_BACKUP_STRATEGIES.has(backupStrategy)) {
    throw new Error(
      `Invalid backup.strategy "${String(backupStrategy)}"; expected preserve-first | keep-initial`,
    );
  }

  const manifestRaw =
    raw.manifest !== undefined ? raw.manifest.trim() : DEFAULT_MANIFEST_PATH;
  if (!manifestRaw) {
    throw new Error('manifest path must not be empty');
  }
  const normalizedManifest = normalizeRelativePosix(projectRoot, manifestRaw);

  const userOpt = raw.optimization;
  if (userOpt) {
    validateOptimizationFields(userOpt, 'optimization');
  }

  let optimization: OptimizationOptions;
  if (!userOpt) {
    optimization = { ...DEFAULT_OPTIMIZATION_OPTIONS };
  } else {
    optimization = {
      preset: userOpt.preset ?? DEFAULT_OPTIMIZATION_OPTIONS.preset,
      quality:
        userOpt.quality !== undefined
          ? userOpt.quality
          : userOpt.preset && userOpt.preset !== 'balanced'
            ? undefined
            : DEFAULT_OPTIMIZATION_OPTIONS.quality,
      effort:
        userOpt.effort !== undefined
          ? userOpt.effort
          : userOpt.preset && userOpt.preset !== 'balanced'
            ? undefined
            : DEFAULT_OPTIMIZATION_OPTIONS.effort,
      format: userOpt.format ?? DEFAULT_OPTIMIZATION_OPTIONS.format,
      preserveMetadata:
        userOpt.preserveMetadata ?? DEFAULT_OPTIMIZATION_OPTIONS.preserveMetadata,
      preserveIcc: userOpt.preserveIcc ?? DEFAULT_OPTIMIZATION_OPTIONS.preserveIcc,
      convertToSrgb:
        userOpt.convertToSrgb ?? DEFAULT_OPTIMIZATION_OPTIONS.convertToSrgb,
      resize: userOpt.resize
        ? {
            maxWidth: userOpt.resize.maxWidth,
            maxHeight: userOpt.resize.maxHeight,
            mode: userOpt.resize.mode ?? 'scale-down',
          }
        : undefined,
      concurrency: userOpt.concurrency,
      minBytes: userOpt.minBytes ?? DEFAULT_OPTIMIZATION_OPTIONS.minBytes,
      minSavingsPercent:
        userOpt.minSavingsPercent ??
        DEFAULT_OPTIMIZATION_OPTIONS.minSavingsPercent,
      removeSourceOnFormatChange:
        userOpt.removeSourceOnFormatChange ??
        DEFAULT_OPTIMIZATION_OPTIONS.removeSourceOnFormatChange,
    };
  }

  const rules = Array.isArray(raw.rules)
    ? raw.rules.map((rule, idx) => {
        if (
          !rule ||
          (typeof rule.match !== 'string' && !Array.isArray(rule.match)) ||
          !rule.optimization
        ) {
          throw new Error(`rules[${idx}] must define "match" and "optimization"`);
        }
        validateOptimizationFields(rule.optimization, `rules[${idx}].optimization`);
        return rule;
      })
    : [];

  return {
    $schema: raw.$schema,
    version: 1,
    cli: {
      ...DEFAULT_CLI_CONFIG,
      ...(raw.cli ?? {}),
    },
    targets: normalizedTargets,
    backup: {
      enabled: backupRaw.enabled ?? DEFAULT_BACKUP_CONFIG.enabled,
      dir: normalizedBackupDir,
      strategy: backupStrategy,
    },
    manifest: normalizedManifest,
    optimization,
    rules,
    budgets: raw.budgets,
  };
}

export async function loadConfig(
  projectRoot = process.cwd(),
  explicitConfigPath?: string,
): Promise<LoadedConfigResult> {
  const resolvedRoot = path.resolve(projectRoot);
  const configPath = await findConfigPath(resolvedRoot, explicitConfigPath);
  const raw = await readJsonFile<UserImgoptConfig>(configPath);
  const config = normalizeConfig(raw, resolvedRoot);
  return {
    configPath,
    projectRoot: resolvedRoot,
    config,
  };
}

export async function saveConfig(
  configPath: string,
  config: ImgoptConfig,
): Promise<void> {
  await writeJsonAtomic(configPath, config);
}

export function resolveEffectiveOptimization(
  config: ImgoptConfig,
  relPosixPath: string,
): OptimizationOptions {
  const normalizedPath = toPosixPath(relPosixPath).replace(/^\.\//, '');
  let effective: OptimizationOptions = {
    ...config.optimization,
    resize: config.optimization.resize
      ? { ...config.optimization.resize }
      : undefined,
  };

  for (const rule of config.rules) {
    const patterns = Array.isArray(rule.match) ? rule.match : [rule.match];
    const isMatch = picomatch.isMatch(normalizedPath, patterns, {
      dot: true,
      nocase: true,
    });
    if (!isMatch) continue;

    const patch = rule.optimization;
    const presetChanged =
      patch.preset !== undefined && patch.preset !== effective.preset;

    effective = {
      ...effective,
      ...patch,
      quality:
        patch.quality !== undefined
          ? patch.quality
          : presetChanged
            ? undefined
            : effective.quality,
      effort:
        patch.effort !== undefined
          ? patch.effort
          : presetChanged
            ? undefined
            : effective.effort,
      resize: patch.resize
        ? {
            ...(effective.resize ?? {}),
            ...patch.resize,
            mode: patch.resize.mode ?? effective.resize?.mode ?? 'scale-down',
          }
        : effective.resize,
    };
  }

  return effective;
}

export function computeOptimizationConfigHash(
  opt: OptimizationOptions,
): string {
  const canonical = {
    preset: opt.preset,
    quality: opt.quality ?? null,
    effort: opt.effort ?? null,
    format: opt.format,
    preserveMetadata: opt.preserveMetadata,
    preserveIcc: opt.preserveIcc,
    convertToSrgb: opt.convertToSrgb,
    resize: opt.resize
      ? {
          maxWidth: opt.resize.maxWidth ?? null,
          maxHeight: opt.resize.maxHeight ?? null,
          mode: opt.resize.mode ?? 'scale-down',
        }
      : null,
    minBytes: opt.minBytes,
    minSavingsPercent: opt.minSavingsPercent,
    removeSourceOnFormatChange: opt.removeSourceOnFormatChange,
  };
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(canonical))
    .digest('hex');
}
