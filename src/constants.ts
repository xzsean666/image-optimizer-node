import type { BackupConfig, CliConfig, ImgoptConfig, OptimizationOptions } from './types.js';

export const DEFAULT_CONFIG_FILENAME = 'imgopt.config.json';
export const CONFIG_FILENAMES = [
  'imgopt.config.json',
  '.imgoptrc.json',
] as const;

export const DEFAULT_CLI_REPO = 'xzsean666/Image-Optimizer-Cli';
export const DEFAULT_CLI_VERSION = 'latest';
export const DEFAULT_BACKUP_DIR = '.imgopt/originals';
export const DEFAULT_MANIFEST_PATH = '.imgopt/manifest.json';

export const DEFAULT_INCLUDE_GLOBS = ['**/*.{png,jpg,jpeg,webp,avif,gif}'];
export const DEFAULT_EXCLUDE_GLOBS = [
  '**/favicon*.*',
  '**/apple-touch-icon*.*',
];

export const SUPPORTED_IMAGE_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.avif',
  '.gif',
]);

export const IGNORED_DIR_NAMES = new Set([
  'node_modules',
  '.git',
  '.hg',
  '.svn',
  '.imgopt',
  'dist',
  'build',
  'out',
  '.next',
  '.nuxt',
  '.output',
  '.svelte-kit',
  '.astro',
  '.vitepress',
  'coverage',
  'target',
  '.cache',
]);

export const DEFAULT_CLI_CONFIG: CliConfig = {
  repo: DEFAULT_CLI_REPO,
  version: DEFAULT_CLI_VERSION,
  autoDownload: true,
  autoUpdate: false,
};

export const DEFAULT_BACKUP_CONFIG: BackupConfig = {
  enabled: true,
  dir: DEFAULT_BACKUP_DIR,
  strategy: 'preserve-first',
};

export const DEFAULT_OPTIMIZATION_OPTIONS: OptimizationOptions = {
  preset: 'balanced',
  quality: 0.95,
  effort: 5,
  format: 'preserve',
  preserveMetadata: false,
  preserveIcc: false,
  convertToSrgb: true,
  minBytes: 1024,
  minSavingsPercent: 1,
  removeSourceOnFormatChange: true,
};

export const DEFAULT_SCHEMA_REF =
  'https://raw.githubusercontent.com/xzsean666/image-optimizer-node/main/schemas/imgopt.config.schema.json';

export function createDefaultConfig(targets: ImgoptConfig['targets']): ImgoptConfig {
  return {
    $schema: DEFAULT_SCHEMA_REF,
    version: 1,
    cli: { ...DEFAULT_CLI_CONFIG },
    targets,
    backup: { ...DEFAULT_BACKUP_CONFIG },
    manifest: DEFAULT_MANIFEST_PATH,
    optimization: { ...DEFAULT_OPTIMIZATION_OPTIONS },
    rules: [],
  };
}

export const CANDIDATE_ASSET_DIRS: ReadonlyArray<{
  dir: string;
  stacks: string[];
}> = [
  { dir: 'src/assets', stacks: ['vite', 'vue', 'react', 'svelte', 'astro', 'angular', 'general'] },
  { dir: 'src/images', stacks: ['vite', 'vue', 'react', 'general'] },
  { dir: 'src/img', stacks: ['vite', 'vue', 'react', 'general'] },
  { dir: 'public', stacks: ['next', 'nuxt', 'vite', 'astro', 'svelte', 'react', 'vue', 'general'] },
  { dir: 'public/images', stacks: ['next', 'nuxt', 'general'] },
  { dir: 'static', stacks: ['svelte', 'docusaurus', 'hugo', 'hexo', 'general'] },
  { dir: 'static/img', stacks: ['docusaurus', 'hugo', 'general'] },
  { dir: 'assets', stacks: ['react-native', 'flutter', 'electron', 'general'] },
  { dir: 'assets/images', stacks: ['react-native', 'flutter', 'general'] },
  { dir: 'app/assets', stacks: ['remix', 'rails', 'general'] },
  { dir: 'docs/public', stacks: ['vitepress', 'docs'] },
  { dir: 'docs/images', stacks: ['docs', 'general'] },
  { dir: 'docs/assets', stacks: ['docs', 'general'] },
  { dir: 'content/images', stacks: ['docs', 'hugo', 'astro', 'general'] },
  { dir: 'resources/images', stacks: ['electron', 'general'] },
  { dir: 'images', stacks: ['general'] },
  { dir: 'img', stacks: ['general'] },
  { dir: 'media', stacks: ['general'] },
];

export const LATEST_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
