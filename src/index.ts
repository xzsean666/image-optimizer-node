export * from './types.js';
export * from './constants.js';
export {
  computeOptimizationConfigHash,
  findConfigPath,
  loadConfig,
  normalizeConfig,
  resolveEffectiveOptimization,
  saveConfig,
  type LoadedConfigResult,
} from './config/loader.js';
export {
  detectProject,
  type DetectedDirectory,
  type ProjectDetectionResult,
} from './config/detector.js';
export {
  downloadCliRelease,
  ensureCli,
  fetchLatestReleaseTag,
  getCliStatus,
  listCachedVersions,
  probeBinaryVersion,
  resolveCacheDir,
  type EnsureCliOptions,
} from './cli-manager/downloader.js';
export {
  resolveReleaseAsset,
  type ReleaseAssetSpec,
} from './cli-manager/platform.js';
export { scanProjectImages, type ScannedImageFile } from './core/scanner.js';
export {
  buildManifestIndex,
  createEmptyManifest,
  findEntryForDiskPath,
  loadManifest,
  saveManifest,
  type ManifestIndex,
} from './core/manifest.js';
export {
  ensureOriginalBackup,
  getBackupRelPath,
  hasValidBackup,
  listBackupFiles,
} from './core/backup.js';
export { sha256Buffer, sha256File } from './core/hash.js';
export { initProject, type InitOptions, type InitResult } from './commands/init.js';
export {
  evaluateBudgets,
  optimizeProject,
  type OptimizeCommandOptions,
} from './commands/optimize.js';
export { checkProject, type CheckCommandOptions } from './commands/check.js';
export {
  restoreOriginals,
  type RestoreCommandOptions,
} from './commands/restore.js';
export { cleanProject, type CleanCommandOptions } from './commands/clean.js';
export {
  doctorProject,
  type DoctorCommandOptions,
} from './commands/doctor.js';
export {
  inspectProject,
  type InspectCommandOptions,
} from './commands/inspect.js';
