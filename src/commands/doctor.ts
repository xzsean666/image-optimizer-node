import fs from 'node:fs/promises';
import path from 'node:path';
import { getCliStatus } from '../cli-manager/downloader.js';
import { loadConfig } from '../config/loader.js';
import { listBackupFiles } from '../core/backup.js';
import { loadManifest } from '../core/manifest.js';
import type { DoctorCheck, DoctorReport } from '../types.js';
import { fileExists, isDirectory } from '../utils/fs.js';
import { resolveInsideRoot } from '../utils/path.js';

export interface DoctorCommandOptions {
  projectRoot?: string;
  configPath?: string;
  checkRemote?: boolean;
}

export async function doctorProject(
  options: DoctorCommandOptions = {},
): Promise<DoctorReport> {
  const checks: DoctorCheck[] = [];
  const projectRoot = path.resolve(options.projectRoot ?? process.cwd());

  let loaded;
  try {
    loaded = await loadConfig(projectRoot, options.configPath);
    checks.push({
      name: 'config',
      status: 'ok',
      message: `Valid config loaded from ${path.relative(projectRoot, loaded.configPath) || loaded.configPath}`,
    });
  } catch (err) {
    checks.push({
      name: 'config',
      status: 'error',
      message: err instanceof Error ? err.message : String(err),
    });
    return { ok: false, checks };
  }

  const { config } = loaded;

  // Target dirs
  let existingTargetCount = 0;
  for (const target of config.targets) {
    const abs = resolveInsideRoot(projectRoot, target.dir);
    if (await isDirectory(abs)) {
      existingTargetCount += 1;
    } else {
      checks.push({
        name: `target:${target.dir}`,
        status: 'warn',
        message: `Target directory "${target.dir}" does not exist on disk`,
      });
    }
  }
  if (existingTargetCount > 0) {
    checks.push({
      name: 'targets',
      status: 'ok',
      message: `${existingTargetCount}/${config.targets.length} target directory(ies) present`,
    });
  }

  // CLI status
  const cliStatus = await getCliStatus(config.cli, options.checkRemote ?? true);
  if (cliStatus.resolvedBinPath && cliStatus.installedVersion) {
    const displayTag = cliStatus.installedTag ?? cliStatus.installedVersion;
    if (cliStatus.updateAvailable && cliStatus.latestRemoteVersion) {
      checks.push({
        name: 'cli-binary',
        status: 'warn',
        message: `Installed imgopt ${displayTag} (${cliStatus.source}); newer release ${cliStatus.latestRemoteVersion} available`,
      });
    } else {
      checks.push({
        name: 'cli-binary',
        status: 'ok',
        message: `imgopt ${displayTag} ready (${cliStatus.source}: ${cliStatus.resolvedBinPath})`,
      });
    }
  } else {
    checks.push({
      name: 'cli-binary',
      status: config.cli.autoDownload ? 'warn' : 'error',
      message: config.cli.autoDownload
        ? `imgopt not downloaded yet; will auto-download ${cliStatus.configuredVersion} on first optimize run`
        : 'imgopt binary not found and cli.autoDownload is false',
    });
  }

  // Manifest & Backup health
  try {
    const manifest = await loadManifest(projectRoot, config.manifest);
    const entryCount = Object.keys(manifest.entries).length;
    checks.push({
      name: 'manifest',
      status: 'ok',
      message: `Manifest valid (${entryCount} tracked asset(s))`,
    });

    if (config.backup.enabled) {
      const backups = await listBackupFiles(projectRoot, config.backup.dir);
      let orphanCount = 0;
      for (const b of backups) {
        const entry = manifest.entries[b.sourceRelPath];
        const srcExists = await fileExists(
          resolveInsideRoot(projectRoot, b.sourceRelPath),
        );
        const outExists = entry
          ? await fileExists(resolveInsideRoot(projectRoot, entry.outputPath))
          : false;
        if (!srcExists && !outExists) orphanCount += 1;
      }
      if (orphanCount > 0) {
        checks.push({
          name: 'backups',
          status: 'warn',
          message: `${backups.length} backup(s) in ${config.backup.dir}; ${orphanCount} orphan(s) can be cleaned via "imgopt-node clean"`,
        });
      } else {
        checks.push({
          name: 'backups',
          status: 'ok',
          message: `Originals backup enabled (${config.backup.dir}, ${backups.length} file(s))`,
        });
      }
    } else {
      checks.push({
        name: 'backups',
        status: 'warn',
        message: 'Original image backup is disabled (backup.enabled = false)',
      });
    }
  } catch (err) {
    checks.push({
      name: 'manifest',
      status: 'error',
      message: err instanceof Error ? err.message : String(err),
    });
  }

  // Gitignore check
  const gitignorePath = path.join(projectRoot, '.gitignore');
  if (await fileExists(gitignorePath)) {
    const content = await fs.readFile(gitignorePath, 'utf8');
    const dirNorm = config.backup.dir.replace(/\/+$/, '');
    const ignored =
      content.includes(dirNorm) || content.includes('.imgopt/');
    checks.push({
      name: 'gitignore',
      status: 'ok',
      message: ignored
        ? `Backup directory (${dirNorm}) is listed in .gitignore`
        : `Backup directory (${dirNorm}) is tracked by Git (team-shared backups)`,
    });
  }

  return {
    ok: checks.every((c) => c.status !== 'error'),
    checks,
  };
}
