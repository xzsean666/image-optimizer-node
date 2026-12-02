import fs from 'node:fs/promises';
import path from 'node:path';
import type { BackupConfig } from '../types.js';
import { atomicCopyFile, fileExists, isFile } from '../utils/fs.js';
import { resolveInsideRoot, toPosixPath } from '../utils/path.js';
import { sha256File } from './hash.js';

export function getBackupRelPath(
  backupDir: string,
  sourceRelPath: string,
): string {
  const cleanDir = toPosixPath(backupDir).replace(/\/+$/, '');
  const cleanRel = toPosixPath(sourceRelPath).replace(/^\/+/, '');
  return `${cleanDir}/${cleanRel}`;
}

export async function ensureOriginalBackup(options: {
  projectRoot: string;
  backupConfig: BackupConfig;
  sourceRelPath: string;
  sourceAbsPath: string;
  isNewSourceVersion: boolean;
}): Promise<string | undefined> {
  const {
    projectRoot,
    backupConfig,
    sourceRelPath,
    sourceAbsPath,
    isNewSourceVersion,
  } = options;

  if (!backupConfig.enabled) {
    return undefined;
  }

  const backupRelPath = getBackupRelPath(backupConfig.dir, sourceRelPath);
  const backupAbsPath = resolveInsideRoot(projectRoot, backupRelPath);
  const exists = await fileExists(backupAbsPath);

  if (!exists) {
    await atomicCopyFile(sourceAbsPath, backupAbsPath);
    return backupRelPath;
  }

  if (backupConfig.strategy === 'preserve-first' && isNewSourceVersion) {
    await atomicCopyFile(sourceAbsPath, backupAbsPath);
  }

  return backupRelPath;
}

export async function hasValidBackup(options: {
  projectRoot: string;
  backupRelPath?: string;
  expectedSha256?: string;
}): Promise<{ exists: boolean; absPath?: string }> {
  if (!options.backupRelPath) {
    return { exists: false };
  }
  const absPath = resolveInsideRoot(options.projectRoot, options.backupRelPath);
  if (!(await isFile(absPath))) {
    return { exists: false };
  }
  if (options.expectedSha256) {
    const actual = await sha256File(absPath);
    if (actual !== options.expectedSha256) {
      return { exists: false };
    }
  }
  return { exists: true, absPath };
}

export async function listBackupFiles(
  projectRoot: string,
  backupDir: string,
): Promise<Array<{ backupRelPath: string; sourceRelPath: string; absPath: string }>> {
  const backupRootAbs = resolveInsideRoot(projectRoot, backupDir);
  const results: Array<{
    backupRelPath: string;
    sourceRelPath: string;
    absPath: string;
  }> = [];

  async function walk(current: string): Promise<void> {
    let entries;
    try {
      entries = await fs.readdir(current, { withFileTypes: true });
    } catch {
      return;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue;
      const absPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(absPath);
      } else if (entry.isFile()) {
        const sourceRelPath = toPosixPath(path.relative(backupRootAbs, absPath));
        const backupRelPath = getBackupRelPath(backupDir, sourceRelPath);
        results.push({ backupRelPath, sourceRelPath, absPath });
      }
    }
  }

  await walk(backupRootAbs);
  return results;
}
