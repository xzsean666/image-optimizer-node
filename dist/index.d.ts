type PresetName = 'balanced' | 'maximum' | 'aggressive';
type FormatPolicy = 'preserve' | 'webp' | 'avif' | 'auto' | 'jpeg' | 'png' | 'gif' | 'force-webp' | 'force-avif';
type ResizeMode = 'scale-down' | 'contain' | 'cover' | 'exact';
type BackupStrategy = 'preserve-first' | 'keep-initial';
interface CliConfig {
    repo: string;
    version: string;
    autoDownload: boolean;
    autoUpdate: boolean;
    cacheDir?: string;
    binPath?: string;
    downloadBaseUrl?: string;
}
interface TargetConfig {
    dir: string;
    include?: string[];
    exclude?: string[];
}
interface BackupConfig {
    enabled: boolean;
    dir: string;
    strategy: BackupStrategy;
}
interface ResizeConfig {
    maxWidth?: number;
    maxHeight?: number;
    mode?: ResizeMode;
}
interface OptimizationOptions {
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
interface RuleConfig {
    match: string | string[];
    optimization: Partial<OptimizationOptions>;
}
interface BudgetConfig {
    maxFileSizeKb?: number;
    maxWidth?: number;
    maxHeight?: number;
}
interface ImgoptConfig {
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
interface UserImgoptConfig {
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
type ManifestEntryStatus = 'optimized' | 'unchanged';
interface ManifestEntry {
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
interface ManifestFile {
    version: 1;
    entries: Record<string, ManifestEntry>;
}
type FileActionStatus = 'optimized' | 'reoptimized-from-backup' | 'skipped-cached' | 'skipped-small' | 'skipped-no-savings' | 'skipped-config-changed-no-backup' | 'failed';
interface OptimizeFileResult {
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
interface OptimizeSummary {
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
interface OptimizeRunReport {
    summary: OptimizeSummary;
    items: OptimizeFileResult[];
    budgetWarnings: BudgetViolation[];
}
interface BudgetViolation {
    path: string;
    rule: 'maxFileSizeKb' | 'maxWidth' | 'maxHeight';
    actual: number;
    limit: number;
}
interface CheckPendingItem {
    path: string;
    reason: 'new-or-modified' | 'config-changed-with-backup';
    bytes: number;
}
interface CheckResult {
    ok: boolean;
    totalScanned: number;
    upToDate: number;
    pending: CheckPendingItem[];
    budgetViolations: BudgetViolation[];
}
interface RestoreItemResult {
    sourcePath: string;
    backupPath: string;
    removedOutputPath?: string;
    restoredBytes: number;
    status: 'restored' | 'missing-backup' | 'skipped';
}
interface RestoreResult {
    dryRun: boolean;
    restoredCount: number;
    missingCount: number;
    items: RestoreItemResult[];
}
interface CleanResult {
    dryRun: boolean;
    removedBackups: string[];
    removedManifestEntries: string[];
    removedCacheVersions: string[];
    reclaimedBytes: number;
}
interface DoctorCheck {
    name: string;
    status: 'ok' | 'warn' | 'error';
    message: string;
}
interface DoctorReport {
    ok: boolean;
    checks: DoctorCheck[];
}
interface CliBinaryInfo {
    binPath: string;
    tag: string;
    version: string;
    source: 'env' | 'config' | 'cache' | 'path' | 'downloaded';
    cacheDir: string;
}
interface CliStatusReport {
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

declare const DEFAULT_CONFIG_FILENAME = "imgopt.config.json";
declare const CONFIG_FILENAMES: readonly ["imgopt.config.json", ".imgoptrc.json"];
declare const DEFAULT_CLI_REPO = "xzsean666/Image-Optimizer-Cli";
declare const DEFAULT_CLI_VERSION = "latest";
declare const DEFAULT_BACKUP_DIR = ".imgopt/originals";
declare const DEFAULT_MANIFEST_PATH = ".imgopt/manifest.json";
declare const DEFAULT_INCLUDE_GLOBS: string[];
declare const DEFAULT_EXCLUDE_GLOBS: string[];
declare const SUPPORTED_IMAGE_EXTENSIONS: Set<string>;
declare const IGNORED_DIR_NAMES: Set<string>;
declare const DEFAULT_CLI_CONFIG: CliConfig;
declare const DEFAULT_BACKUP_CONFIG: BackupConfig;
declare const DEFAULT_OPTIMIZATION_OPTIONS: OptimizationOptions;
declare const DEFAULT_SCHEMA_REF = "https://raw.githubusercontent.com/xzsean666/image-optimizer-node/main/schemas/imgopt.config.schema.json";
declare function createDefaultConfig(targets: ImgoptConfig['targets']): ImgoptConfig;
declare const CANDIDATE_ASSET_DIRS: ReadonlyArray<{
    dir: string;
    stacks: string[];
}>;
declare const LATEST_CACHE_TTL_MS: number;

interface LoadedConfigResult {
    configPath: string;
    projectRoot: string;
    config: ImgoptConfig;
}
declare function findConfigPath(projectRoot: string, explicitPath?: string): Promise<string>;
declare function normalizeConfig(raw: UserImgoptConfig, projectRoot: string): ImgoptConfig;
declare function loadConfig(projectRoot?: string, explicitConfigPath?: string): Promise<LoadedConfigResult>;
declare function saveConfig(configPath: string, config: ImgoptConfig): Promise<void>;
declare function resolveEffectiveOptimization(config: ImgoptConfig, relPosixPath: string): OptimizationOptions;
declare function computeOptimizationConfigHash(opt: OptimizationOptions): string;

interface DetectedDirectory {
    dir: string;
    imageCount: number;
    source: 'standard' | 'monorepo' | 'custom';
}
interface ProjectDetectionResult {
    projectRoot: string;
    stacks: string[];
    isMonorepo: boolean;
    detectedDirs: DetectedDirectory[];
    suggestedTargets: TargetConfig[];
}
declare function detectProject(projectRoot?: string, customDirs?: string[]): Promise<ProjectDetectionResult>;

interface EnsureCliOptions {
    cliConfig?: Partial<CliConfig>;
    forceUpdate?: boolean;
    versionOverride?: string;
}
declare function resolveCacheDir(cliConfig?: Partial<CliConfig>): string;
declare function probeBinaryVersion(binPath: string): Promise<string>;
declare function fetchLatestReleaseTag(repo: string): Promise<string>;
declare function listCachedVersions(cacheDir: string): Promise<string[]>;
declare function downloadCliRelease(options: {
    repo?: string;
    version?: string;
    cacheDir?: string;
    downloadBaseUrl?: string;
    force?: boolean;
}): Promise<CliBinaryInfo>;
declare function ensureCli(options?: EnsureCliOptions): Promise<CliBinaryInfo>;
declare function getCliStatus(cliConfig?: Partial<CliConfig>, checkRemote?: boolean): Promise<CliStatusReport>;

interface ReleaseAssetSpec {
    platformKey: string;
    assetName: string;
    checksumAssetName: string;
    archiveType: 'tar.gz' | 'zip';
    binaryName: string;
}
declare function resolveReleaseAsset(platform?: NodeJS.Platform, arch?: string): ReleaseAssetSpec;

interface ScannedImageFile {
    /** Path relative to project root (POSIX style, e.g. "src/assets/hero.png") */
    relPath: string;
    /** Absolute path on disk */
    absPath: string;
    /** File size in bytes */
    byteSize: number;
    /** Matched target dir relative to project root */
    targetDir: string;
}
declare function scanProjectImages(projectRoot: string, config: ImgoptConfig, onlyRelPaths?: Set<string>): Promise<ScannedImageFile[]>;

declare function createEmptyManifest(): ManifestFile;
declare function loadManifest(projectRoot: string, manifestRelPath: string): Promise<ManifestFile>;
declare function saveManifest(projectRoot: string, manifestRelPath: string, manifest: ManifestFile): Promise<string>;
interface ManifestIndex {
    bySourcePath: Map<string, ManifestEntry>;
    byOutputPath: Map<string, ManifestEntry>;
}
declare function buildManifestIndex(manifest: ManifestFile): ManifestIndex;
declare function findEntryForDiskPath(index: ManifestIndex, relPath: string): ManifestEntry | undefined;

declare function getBackupRelPath(backupDir: string, sourceRelPath: string): string;
declare function ensureOriginalBackup(options: {
    projectRoot: string;
    backupConfig: BackupConfig;
    sourceRelPath: string;
    sourceAbsPath: string;
    isNewSourceVersion: boolean;
}): Promise<string | undefined>;
declare function hasValidBackup(options: {
    projectRoot: string;
    backupRelPath?: string;
    expectedSha256?: string;
}): Promise<{
    exists: boolean;
    absPath?: string;
}>;
declare function listBackupFiles(projectRoot: string, backupDir: string): Promise<Array<{
    backupRelPath: string;
    sourceRelPath: string;
    absPath: string;
}>>;

declare function sha256File(filePath: string): Promise<string>;
declare function sha256Buffer(data: Uint8Array | string): string;

interface InitOptions {
    projectRoot?: string;
    configPath?: string;
    dirs?: string[];
    template?: 'general' | 'web';
    backup?: boolean;
    backupDir?: string;
    cliVersion?: string;
    preset?: PresetName;
    quality?: number;
    effort?: number;
    format?: FormatPolicy;
    ci?: boolean;
    gitignore?: boolean;
    force?: boolean;
}
interface InitResult {
    configPath: string;
    config: ImgoptConfig;
    stacks: string[];
    detectedDirs: Array<{
        dir: string;
        imageCount: number;
        source: string;
    }>;
    ciWorkflowPath?: string;
    gitignoreUpdated: boolean;
}
declare function initProject(options?: InitOptions): Promise<InitResult>;

interface OptimizeCommandOptions {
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
declare function optimizeProject(options?: OptimizeCommandOptions): Promise<OptimizeRunReport>;
declare function evaluateBudgets(config: ImgoptConfig, binPath: string | null, projectRoot: string, diskAbsPaths: string[], results?: OptimizeFileResult[]): Promise<BudgetViolation[]>;

interface CheckCommandOptions {
    projectRoot?: string;
    configPath?: string;
    checkDimensions?: boolean;
}
declare function checkProject(options?: CheckCommandOptions): Promise<CheckResult>;

interface RestoreCommandOptions {
    projectRoot?: string;
    configPath?: string;
    patterns?: string[];
    all?: boolean;
    dryRun?: boolean;
    deleteBackup?: boolean;
}
declare function restoreOriginals(options?: RestoreCommandOptions): Promise<RestoreResult>;

interface CleanCommandOptions {
    projectRoot?: string;
    configPath?: string;
    dryRun?: boolean;
    cache?: boolean;
}
declare function cleanProject(options?: CleanCommandOptions): Promise<CleanResult>;

interface DoctorCommandOptions {
    projectRoot?: string;
    configPath?: string;
    checkRemote?: boolean;
}
declare function doctorProject(options?: DoctorCommandOptions): Promise<DoctorReport>;

interface ImgoptInspectEntry {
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

interface InspectCommandOptions {
    projectRoot?: string;
    configPath?: string;
    targetPath?: string;
}
declare function inspectProject(options?: InspectCommandOptions): Promise<ImgoptInspectEntry[]>;

export { type BackupConfig, type BackupStrategy, type BudgetConfig, type BudgetViolation, CANDIDATE_ASSET_DIRS, CONFIG_FILENAMES, type CheckCommandOptions, type CheckPendingItem, type CheckResult, type CleanCommandOptions, type CleanResult, type CliBinaryInfo, type CliConfig, type CliStatusReport, DEFAULT_BACKUP_CONFIG, DEFAULT_BACKUP_DIR, DEFAULT_CLI_CONFIG, DEFAULT_CLI_REPO, DEFAULT_CLI_VERSION, DEFAULT_CONFIG_FILENAME, DEFAULT_EXCLUDE_GLOBS, DEFAULT_INCLUDE_GLOBS, DEFAULT_MANIFEST_PATH, DEFAULT_OPTIMIZATION_OPTIONS, DEFAULT_SCHEMA_REF, type DetectedDirectory, type DoctorCheck, type DoctorCommandOptions, type DoctorReport, type EnsureCliOptions, type FileActionStatus, type FormatPolicy, IGNORED_DIR_NAMES, type ImgoptConfig, type InitOptions, type InitResult, type InspectCommandOptions, LATEST_CACHE_TTL_MS, type LoadedConfigResult, type ManifestEntry, type ManifestEntryStatus, type ManifestFile, type ManifestIndex, type OptimizationOptions, type OptimizeCommandOptions, type OptimizeFileResult, type OptimizeRunReport, type OptimizeSummary, type PresetName, type ProjectDetectionResult, type ReleaseAssetSpec, type ResizeConfig, type ResizeMode, type RestoreCommandOptions, type RestoreItemResult, type RestoreResult, type RuleConfig, SUPPORTED_IMAGE_EXTENSIONS, type ScannedImageFile, type TargetConfig, type UserImgoptConfig, buildManifestIndex, checkProject, cleanProject, computeOptimizationConfigHash, createDefaultConfig, createEmptyManifest, detectProject, doctorProject, downloadCliRelease, ensureCli, ensureOriginalBackup, evaluateBudgets, fetchLatestReleaseTag, findConfigPath, findEntryForDiskPath, getBackupRelPath, getCliStatus, hasValidBackup, initProject, inspectProject, listBackupFiles, listCachedVersions, loadConfig, loadManifest, normalizeConfig, optimizeProject, probeBinaryVersion, resolveCacheDir, resolveEffectiveOptimization, resolveReleaseAsset, restoreOriginals, saveConfig, saveManifest, scanProjectImages, sha256Buffer, sha256File };
