import fs from 'node:fs/promises';
import picomatch from 'picomatch';
import { loadConfig } from '../config/loader.js';
import { getBackupRelPath, listBackupFiles } from '../core/backup.js';
import { loadManifest, saveManifest } from '../core/manifest.js';
import type { RestoreItemResult, RestoreResult } from '../types.js';
import { atomicCopyFile, fileExists, isFile } from '../utils/fs.js';
import { resolveInsideRoot, toPosixPath } from '../utils/path.js';

export interface RestoreCommandOptions {
  projectRoot?: string;
  configPath?: string;
  patterns?: string[];
  all?: boolean;
  dryRun?: boolean;
  deleteBackup?: boolean;
}

export async function restoreOriginals(
  options: RestoreCommandOptions = {},
): Promise<RestoreResult> {
  const { projectRoot, config } = await loadConfig(
    options.projectRoot,
    options.configPath,
  );
  const dryRun = Boolean(options.dryRun);
  const patterns = (options.patterns ?? []).map((p) =>
    toPosixPath(p.trim()).replace(/^\.\//, ''),
  );

  if (!options.all && patterns.length === 0) {
    throw new Error(
      'Specify file path/glob patterns to restore, or pass --all to restore all backed-up originals.',
    );
  }

  const manifest = await loadManifest(projectRoot, config.manifest);
  const backupFiles = await listBackupFiles(projectRoot, config.backup.dir);

  const candidateSourcePaths = new Set<string>([
    ...Object.keys(manifest.entries),
    ...backupFiles.map((b) => b.sourceRelPath),
  ]);

  const matcher =
    patterns.length > 0
      ? picomatch(patterns, { dot: true, nocase: true })
      : () => true;

  const items: RestoreItemResult[] = [];
  let manifestDirty = false;

  for (const sourcePath of [...candidateSourcePaths].sort()) {
    if (!options.all && !matcher(sourcePath)) {
      continue;
    }

    const entry = manifest.entries[sourcePath];
    const backupRelPath =
      entry?.backupPath ?? getBackupRelPath(config.backup.dir, sourcePath);
    const backupAbsPath = resolveInsideRoot(projectRoot, backupRelPath);

    if (!(await isFile(backupAbsPath))) {
      items.push({
        sourcePath,
        backupPath: backupRelPath,
        restoredBytes: 0,
        status: 'missing-backup',
      });
      continue;
    }

    const backupStat = await fs.stat(backupAbsPath);
    const destAbsPath = resolveInsideRoot(projectRoot, sourcePath);

    let removedOutputPath: string | undefined;
    if (entry && entry.outputPath !== sourcePath) {
      const convertedAbsPath = resolveInsideRoot(projectRoot, entry.outputPath);
      if (await fileExists(convertedAbsPath)) {
        removedOutputPath = entry.outputPath;
      }
    }

    if (!dryRun) {
      await atomicCopyFile(backupAbsPath, destAbsPath);
      if (removedOutputPath) {
        await fs.rm(resolveInsideRoot(projectRoot, removedOutputPath), {
          force: true,
        });
      }
      if (options.deleteBackup) {
        await fs.rm(backupAbsPath, { force: true });
      }
      if (entry) {
        delete manifest.entries[sourcePath];
        manifestDirty = true;
      }
    }

    items.push({
      sourcePath,
      backupPath: backupRelPath,
      removedOutputPath,
      restoredBytes: backupStat.size,
      status: 'restored',
    });
  }

  if (manifestDirty && !dryRun) {
    await saveManifest(projectRoot, config.manifest, manifest);
  }

  return {
    dryRun,
    restoredCount: items.filter((i) => i.status === 'restored').length,
    missingCount: items.filter((i) => i.status === 'missing-backup').length,
    items,
  };
}
