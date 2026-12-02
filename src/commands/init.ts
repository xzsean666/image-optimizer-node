import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectProject } from '../config/detector.js';
import { saveConfig } from '../config/loader.js';
import {
  createDefaultConfig,
  DEFAULT_BACKUP_DIR,
  DEFAULT_CONFIG_FILENAME,
} from '../constants.js';
import type { FormatPolicy, ImgoptConfig, PresetName } from '../types.js';
import { atomicWriteFile, fileExists } from '../utils/fs.js';

export interface InitOptions {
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

export interface InitResult {
  configPath: string;
  config: ImgoptConfig;
  stacks: string[];
  detectedDirs: Array<{ dir: string; imageCount: number; source: string }>;
  ciWorkflowPath?: string;
  gitignoreUpdated: boolean;
}

import fsSync from 'node:fs';

function getPackageRoot(): string {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 6; i += 1) {
    const pkgPath = path.join(dir, 'package.json');
    if (fsSync.existsSync(pkgPath)) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
}

async function ensureGitignoreLines(
  projectRoot: string,
  linesToEnsure: string[],
): Promise<boolean> {
  const gitignorePath = path.join(projectRoot, '.gitignore');
  let content = '';
  if (await fileExists(gitignorePath)) {
    content = await fs.readFile(gitignorePath, 'utf8');
  }
  const existingLines = new Set(
    content.split(/\r?\n/).map((line) => line.trim()),
  );
  const missing = linesToEnsure.filter((line) => !existingLines.has(line));
  if (missing.length === 0) {
    return false;
  }

  const suffix =
    (content.length > 0 && !content.endsWith('\n') ? '\n' : '') +
    `\n# image-optimizer-node\n${missing.join('\n')}\n`;
  await atomicWriteFile(gitignorePath, content + suffix);
  return true;
}

export async function initProject(options: InitOptions = {}): Promise<InitResult> {
  const projectRoot = path.resolve(options.projectRoot ?? process.cwd());
  const configPath = path.resolve(
    projectRoot,
    options.configPath ?? DEFAULT_CONFIG_FILENAME,
  );

  if (!options.force && (await fileExists(configPath))) {
    throw new Error(
      `Configuration already exists at ${configPath}. Pass --force to overwrite.`,
    );
  }

  const detection = await detectProject(projectRoot, options.dirs ?? []);
  const config = createDefaultConfig(detection.suggestedTargets);

  if (options.cliVersion) {
    config.cli.version = options.cliVersion;
  }
  if (options.backup !== undefined) {
    config.backup.enabled = options.backup;
  }
  if (options.backupDir) {
    config.backup.dir = options.backupDir;
  }
  if (options.preset) {
    config.optimization.preset = options.preset;
    if (options.preset !== 'balanced') {
      if (options.quality === undefined) {
        delete config.optimization.quality;
      }
      if (options.effort === undefined) {
        delete config.optimization.effort;
      }
    }
  }
  if (options.quality !== undefined) {
    config.optimization.quality = options.quality;
  }
  if (options.effort !== undefined) {
    config.optimization.effort = options.effort;
  }
  if (options.format) {
    config.optimization.format = options.format;
  }
  if (options.template === 'web') {
    config.optimization.resize = {
      maxWidth: 2560,
      maxHeight: 2560,
      mode: 'scale-down',
    };
  }

  await saveConfig(configPath, config);

  let ciWorkflowPath: string | undefined;
  if (options.ci) {
    const templatePath = path.join(
      getPackageRoot(),
      'templates',
      'workflows',
      'optimize-images.yml',
    );
    const workflowDest = path.join(
      projectRoot,
      '.github',
      'workflows',
      'optimize-images.yml',
    );
    if (options.force || !(await fileExists(workflowDest))) {
      const templateContent = await fs.readFile(templatePath, 'utf8');
      await atomicWriteFile(workflowDest, templateContent);
    }
    ciWorkflowPath = path.relative(projectRoot, workflowDest);
  }

  let gitignoreUpdated = false;
  if (options.gitignore) {
    const backupEntry = `${(config.backup.dir || DEFAULT_BACKUP_DIR).replace(/\/+$/, '')}/`;
    gitignoreUpdated = await ensureGitignoreLines(projectRoot, [backupEntry]);
  }

  return {
    configPath,
    config,
    stacks: detection.stacks,
    detectedDirs: detection.detectedDirs,
    ciWorkflowPath,
    gitignoreUpdated,
  };
}
