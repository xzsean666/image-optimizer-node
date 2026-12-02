export type PresetName = 'balanced' | 'maximum' | 'aggressive';

export type FormatPolicy =
  | 'preserve'
  | 'webp'
  | 'avif'
  | 'auto'
  | 'jpeg'
  | 'png'
  | 'gif'
  | 'force-webp'
  | 'force-avif';

export type ResizeMode = 'scale-down' | 'contain' | 'cover' | 'exact';

export type BackupStrategy = 'preserve-first' | 'keep-initial';

export interface CliConfig {
  repo: string;
  version: string;
  autoDownload: boolean;
  autoUpdate: boolean;
  cacheDir?: string;
  binPath?: string;
  downloadBaseUrl?: string;
}

export interface TargetConfig {
  dir: string;
  include?: string[];
  exclude?: string[];
}

export interface BackupConfig {
  enabled: boolean;
  dir: string;
  strategy: BackupStrategy;
}

export interface ResizeConfig {
  maxWidth?: number;
  maxHeight?: number;
  mode?: ResizeMode;
}

export interface OptimizationOptions {
  preset: PresetName;
  quality?: number;
  effort?: number;
  format: FormatPolicy;
  preserveMetadata: boolean;
  preserveIcc: boolean;
  convertToSrgb: boolean;
  resize?: ResizeConfig;
  concurrency?: number;
  minBytes: number;
  minSavingsPercent: number;
  removeSourceOnFormatChange: boolean;
}

export interface RuleConfig {
  match: string | string[];
  optimization: Partial<OptimizationOptions>;
}

export interface BudgetConfig {
  maxFileSizeKb?: number;
  maxWidth?: number;
  maxHeight?: number;
}

export interface ImgoptConfig {
  $schema?: string;
  version: 1;
  cli: CliConfig;
  targets: TargetConfig[];
  backup: BackupConfig;
  manifest: string;
  optimization: OptimizationOptions;
  rules: RuleConfig[];
  budgets?: BudgetConfig;
}

export interface UserImgoptConfig {
  $schema?: string;
  version?: 1;
  cli?: Partial<CliConfig>;
  targets: TargetConfig[];
  backup?: Partial<BackupConfig>;
  manifest?: string;
  optimization?: Partial<OptimizationOptions>;
  rules?: RuleConfig[];
  budgets?: BudgetConfig;
}

export type ManifestEntryStatus = 'optimized' | 'unchanged';

export interface ManifestEntry {
  sourcePath: string;
  outputPath: string;
  originalSha256: string;
  optimizedSha256: string;
  configHash: string;
  originalBytes: number;
  optimizedBytes: number;
  format: string;
  qualityScore?: number;
  backupPath?: string;
  status: ManifestEntryStatus;
  cliVersion: string;
  updatedAt: string;
}

export interface ManifestFile {
  version: 1;
  entries: Record<string, ManifestEntry>;
}

export type FileActionStatus =
  | 'optimized'
  | 'reoptimized-from-backup'
  | 'skipped-cached'
  | 'skipped-small'
  | 'skipped-no-savings'
  | 'skipped-config-changed-no-backup'
  | 'failed';

export interface OptimizeFileResult {
  sourcePath: string;
  outputPath: string;
  status: FileActionStatus;
  originalBytes: number;
  optimizedBytes: number;
  savedBytes: number;
  savedPercent: number;
  format?: string;
  qualityScore?: number;
  backupPath?: string;
  error?: string;
}

export interface OptimizeSummary {
  totalScanned: number;
  optimized: number;
  reoptimizedFromBackup: number;
  skippedCached: number;
  skippedSmall: number;
  skippedNoSavings: number;
  skippedConfigChangedNoBackup: number;
  failed: number;
  originalBytes: number;
  optimizedBytes: number;
  savedBytes: number;
  savedPercent: number;
  elapsedMs: number;
  dryRun: boolean;
  cliVersion: string;
}

export interface OptimizeRunReport {
  summary: OptimizeSummary;
  items: OptimizeFileResult[];
  budgetWarnings: BudgetViolation[];
}

export interface BudgetViolation {
  path: string;
  rule: 'maxFileSizeKb' | 'maxWidth' | 'maxHeight';
  actual: number;
  limit: number;
}

export interface CheckPendingItem {
  path: string;
  reason: 'new-or-modified' | 'config-changed-with-backup';
  bytes: number;
}

export interface CheckResult {
  ok: boolean;
  totalScanned: number;
  upToDate: number;
  pending: CheckPendingItem[];
  budgetViolations: BudgetViolation[];
}

export interface RestoreItemResult {
  sourcePath: string;
  backupPath: string;
  removedOutputPath?: string;
  restoredBytes: number;
  status: 'restored' | 'missing-backup' | 'skipped';
}

export interface RestoreResult {
  dryRun: boolean;
  restoredCount: number;
  missingCount: number;
  items: RestoreItemResult[];
}

export interface CleanResult {
  dryRun: boolean;
  removedBackups: string[];
  removedManifestEntries: string[];
  removedCacheVersions: string[];
  reclaimedBytes: number;
}

export interface DoctorCheck {
  name: string;
  status: 'ok' | 'warn' | 'error';
  message: string;
}

export interface DoctorReport {
  ok: boolean;
  checks: DoctorCheck[];
}

export interface CliBinaryInfo {
  binPath: string;
  tag: string;
  version: string;
  source: 'env' | 'config' | 'cache' | 'path' | 'downloaded';
  cacheDir: string;
}

export interface CliStatusReport {
  repo: string;
  configuredVersion: string;
  resolvedBinPath: string | null;
  installedTag: string | null;
  installedVersion: string | null;
  source: CliBinaryInfo['source'] | 'missing';
  latestRemoteVersion: string | null;
  updateAvailable: boolean;
  cacheDir: string;
  cachedVersions: string[];
}
