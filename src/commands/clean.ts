import fs from 'node:fs/promises';
import path from 'node:path';
import {
  getCliStatus,
  listCachedVersions,
  resolveCacheDir,
} from '../cli-manager/downloader.js';
import { loadConfig } from '../config/loader.js';
import { listBackupFiles } from '../core/backup.js';
import { loadManifest, saveManifest } from '../core/manifest.js';
import type { CleanResult } from '../types.js';
import { fileExists } from '../utils/fs.js';
import { resolveInsideRoot } from '../utils/path.js';

export interface CleanCommandOptions {
  projectRoot?: string;
  configPath?: string;
  dryRun?: boolean;
  cache?: boolean;
}

export async function cleanProject(
  options: CleanCommandOptions = {},
): Promise<CleanResult> {
  const { projectRoot, config } = await loadConfig(
    options.projectRoot,
    options.configPath,
  );
  const dryRun = Boolean(options.dryRun);
  const manifest = await loadManifest(projectRoot, config.manifest);
  const backups = await listBackupFiles(projectRoot, config.backup.dir);

  const removedBackups: string[] = [];
  const removedManifestEntries: string[] = [];
  const removedCacheVersions: string[] = [];
  let reclaimedBytes = 0;

  // 1. Orphan backup files whose target/source image no longer exists in project
  for (const backup of backups) {
    const sourceAbs = resolveInsideRoot(projectRoot, backup.sourceRelPath);
    const entry = manifest.entries[backup.sourceRelPath];
    const outputExists = entry
      ? await fileExists(resolveInsideRoot(projectRoot, entry.outputPath))
      : false;
    const sourceExists = await fileExists(sourceAbs);

    if (!sourceExists && !outputExists) {
      const stat = await fs.stat(backup.absPath);
      reclaimedBytes += stat.size;
      removedBackups.push(backup.backupRelPath);
      if (!dryRun) {
        await fs.rm(backup.absPath, { force: true });
      }
    }
  }

  // 2. Stale manifest entries pointing to non-existent files
  let manifestDirty = false;
  for (const [key, entry] of Object.entries(manifest.entries)) {
    const sourceExists = await fileExists(
      resolveInsideRoot(projectRoot, entry.sourcePath),
    );
    const outputExists = await fileExists(
      resolveInsideRoot(projectRoot, entry.outputPath),
    );
    if (!sourceExists && !outputExists) {
      removedManifestEntries.push(key);
      if (!dryRun) {
        delete manifest.entries[key];
        manifestDirty = true;
      }
    }
  }

  if (manifestDirty && !dryRun) {
    await saveManifest(projectRoot, config.manifest, manifest);
  }

  // 3. Optionally clean old cached CLI binary versions (keep only currently active version)
  if (options.cache) {
    const cacheDir = resolveCacheDir(config.cli);
    const cachedVersions = await listCachedVersions(cacheDir);
    const status = await getCliStatus(config.cli, false);
    const keepVersion = status.installedTag ?? status.installedVersion;

    for (const ver of cachedVersions) {
      if (keepVersion && ver === keepVersion) continue;
      const verDir = path.join(cacheDir, ver);
      removedCacheVersions.push(ver);
      if (!dryRun) {
        await fs.rm(verDir, { recursive: true, force: true });
      }
    }
  }

  return {
    dryRun,
    removedBackups,
    removedManifestEntries,
    removedCacheVersions,
    reclaimedBytes,
  };
}
