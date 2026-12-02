#!/usr/bin/env node
import fsSync from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Command } from 'commander';
import pc from 'picocolors';
import {
  downloadCliRelease,
  ensureCli,
  getCliStatus,
} from './cli-manager/downloader.js';
import { loadConfig } from './config/loader.js';
import { checkProject } from './commands/check.js';
import { cleanProject } from './commands/clean.js';
import { doctorProject } from './commands/doctor.js';
import { initProject } from './commands/init.js';
import { inspectProject } from './commands/inspect.js';
import { optimizeProject } from './commands/optimize.js';
import { restoreOriginals } from './commands/restore.js';
import type { FormatPolicy, PresetName } from './types.js';
import { formatBytes, formatPercent } from './utils/format.js';

function readPackageVersion(): string {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (let i = 0; i < 6; i += 1) {
    const pkgPath = path.join(dir, 'package.json');
    if (fsSync.existsSync(pkgPath)) {
      try {
        const parsed = JSON.parse(fsSync.readFileSync(pkgPath, 'utf8')) as {
          version?: string;
        };
        if (parsed.version) return parsed.version;
      } catch {
        break;
      }
    }
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return '0.1.0';
}

async function tryLoadCliConfig(configPath?: string) {
  try {
    const loaded = await loadConfig(process.cwd(), configPath);
    return loaded.config.cli;
  } catch {
    return undefined;
  }
}

const program = new Command();

program
  .name('imgopt-node')
  .description(
    'Node.js asset optimizer powered by imgopt with auto-init config, idempotent incremental manifest, original backup/restore, and GitHub Action CLI management',
  )
  .version(readPackageVersion());

program
  .command('init')
  .description(
    'Auto-detect project image directories (assets, public, static, docs, etc.) and generate imgopt.config.json',
  )
  .option('-c, --config <path>', 'Output config file path', 'imgopt.config.json')
  .option('-d, --dir <dirs...>', 'Explicit asset directories to include')
  .option(
    '--template <name>',
    'Preset template (general | web)',
    'general',
  )
  .option('--no-backup', 'Disable original image backups in generated config')
  .option(
    '--backup-dir <dir>',
    'Directory for preserving original images',
    '.imgopt/originals',
  )
  .option('--cli-version <tag>', 'Target imgopt CLI release tag', 'latest')
  .option(
    '--preset <preset>',
    'Default optimization preset (balanced | maximum | aggressive)',
  )
  .option('--quality <number>', 'Target SSIM quality (0.0 - 1.0)', parseFloat)
  .option('--effort <number>', 'Encoder effort (1 - 6)', (v) =>
    parseInt(v, 10),
  )
  .option('--format <policy>', 'Default output format policy', 'preserve')
  .option('--ci', 'Generate .github/workflows/optimize-images.yml workflow')
  .option('--gitignore', 'Add backup directory to .gitignore')
  .option('-f, --force', 'Overwrite existing configuration file')
  .option('--json', 'Output result as JSON')
  .action(async (opts) => {
    const result = await initProject({
      configPath: opts.config,
      dirs: opts.dir,
      template: opts.template === 'web' ? 'web' : 'general',
      backup: opts.backup,
      backupDir: opts.backupDir,
      cliVersion: opts.cliVersion,
      preset: opts.preset as PresetName | undefined,
      quality: opts.quality,
      effort: opts.effort,
      format: opts.format as FormatPolicy,
      ci: Boolean(opts.ci),
      gitignore: Boolean(opts.gitignore),
      force: Boolean(opts.force),
    });

    if (opts.json) {
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    console.log(pc.green('✔ Initialized imgopt-node configuration'));
    console.log(`  Config:   ${result.configPath}`);
    console.log(`  Stacks:   ${result.stacks.join(', ')}`);
    console.log(
      `  Targets:  ${result.config.targets.map((t) => t.dir).join(', ')}`,
    );
    if (result.detectedDirs.length > 0) {
      for (const d of result.detectedDirs) {
        console.log(
          `            - ${d.dir} (${d.imageCount} image(s), ${d.source})`,
        );
      }
    }
    console.log(
      `  Backup:   ${result.config.backup.enabled ? `enabled -> ${result.config.backup.dir}` : 'disabled'}`,
    );
    console.log(`  Manifest: ${result.config.manifest}`);
    if (result.ciWorkflowPath) {
      console.log(`  Workflow: ${result.ciWorkflowPath}`);
    }
    if (result.gitignoreUpdated) {
      console.log('  Updated:  .gitignore');
    }
    console.log(
      pc.cyan('\nNext step: run `imgopt-node optimize` to optimize your images.'),
    );
  });

program
  .command('optimize')
  .alias('opt')
  .description(
    'Incrementally optimize configured image targets without reprocessing unchanged images',
  )
  .option('-c, --config <path>', 'Path to imgopt.config.json')
  .option('--dry-run', 'Preview optimizations without writing files')
  .option('--staged', 'Only optimize Git-staged image files and re-stage results')
  .option('--force', 'Reprocess files even if cached or below minBytes')
  .option(
    '--reprocess-on-config-change',
    'Allow reprocessing already-optimized images when config changed and no backup exists',
  )
  .option('--update-cli', 'Check and download latest imgopt CLI before running')
  .option('--cli-version <tag>', 'Override target imgopt CLI release version')
  .option('--concurrency <n>', 'Worker concurrency override', (v) =>
    parseInt(v, 10),
  )
  .option(
    '--fail-on-budget',
    'Exit with non-zero status if any budget warning occurs',
  )
  .option('--json', 'Output machine-readable JSON report')
  .option('-q, --quiet', 'Suppress per-file output')
  .action(async (opts) => {
    const report = await optimizeProject({
      configPath: opts.config,
      dryRun: Boolean(opts.dryRun),
      staged: Boolean(opts.staged),
      force: Boolean(opts.force),
      reprocessOnConfigChange: Boolean(opts.reprocessOnConfigChange),
      updateCli: Boolean(opts.updateCli),
      cliVersion: opts.cliVersion,
      concurrency: opts.concurrency,
    });

    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      if (!opts.quiet) {
        for (const item of report.items) {
          if (
            item.status === 'optimized' ||
            item.status === 'reoptimized-from-backup'
          ) {
            const tag =
              item.status === 'reoptimized-from-backup'
                ? pc.magenta('[reoptimized]')
                : pc.green('[optimized]');
            const arrow =
              item.sourcePath !== item.outputPath
                ? `${item.sourcePath} -> ${item.outputPath}`
                : item.outputPath;
            console.log(
              `${tag} ${arrow} (${formatBytes(item.originalBytes)} -> ${formatBytes(item.optimizedBytes)}, -${formatPercent(item.savedPercent)}${item.qualityScore !== undefined ? `, SSIM ${item.qualityScore.toFixed(4)}` : ''})`,
            );
          } else if (item.status === 'failed') {
            console.error(
              `${pc.red('[failed]')} ${item.sourcePath}: ${item.error ?? 'error'}`,
            );
          } else if (item.status === 'skipped-config-changed-no-backup') {
            console.log(
              `${pc.yellow('[skipped:no-backup]')} ${item.outputPath} (config changed; no original backup to avoid lossy re-encoding)`,
            );
          }
        }
      }

      const s = report.summary;
      console.log(
        `\n${s.dryRun ? pc.yellow('Dry-run summary') : pc.bold('Summary')} (imgopt ${s.cliVersion}):`,
      );
      console.log(`  Scanned:       ${s.totalScanned}`);
      console.log(
        `  Optimized:     ${s.optimized}${s.reoptimizedFromBackup > 0 ? ` (+${s.reoptimizedFromBackup} from backup)` : ''}`,
      );
      console.log(
        `  Skipped:       ${s.skippedCached} cached, ${s.skippedSmall} small, ${s.skippedNoSavings} no-savings${s.skippedConfigChangedNoBackup > 0 ? `, ${s.skippedConfigChangedNoBackup} no-backup` : ''}`,
      );
      if (s.failed > 0) {
        console.log(pc.red(`  Failed:        ${s.failed}`));
      }
      console.log(
        `  Total size:    ${formatBytes(s.originalBytes)} -> ${formatBytes(s.optimizedBytes)} (saved ${formatBytes(s.savedBytes)}, ${formatPercent(s.savedPercent)})`,
      );
      console.log(`  Elapsed:       ${s.elapsedMs} ms`);

      if (report.budgetWarnings.length > 0) {
        console.log(pc.yellow('\nBudget warnings:'));
        for (const w of report.budgetWarnings) {
          console.log(
            `  - ${w.path}: ${w.rule} = ${w.actual} (limit ${w.limit})`,
          );
        }
      }
    }

    if (
      report.summary.failed > 0 ||
      (opts.failOnBudget && report.budgetWarnings.length > 0)
    ) {
      process.exitCode = 1;
    }
  });

program
  .command('check')
  .description(
    'Verify all target images are already optimized and comply with configured size/dimension budgets (ideal for CI)',
  )
  .option('-c, --config <path>', 'Path to imgopt.config.json')
  .option('--json', 'Output check result as JSON')
  .action(async (opts) => {
    const result = await checkProject({ configPath: opts.config });
    if (opts.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(
        result.ok
          ? pc.green(`✔ All ${result.upToDate} image(s) are up-to-date and within budgets.`)
          : pc.red(`✖ Optimization check failed:`),
      );
      if (result.pending.length > 0) {
        console.log(
          pc.yellow(`\nPending optimization (${result.pending.length}):`),
        );
        for (const item of result.pending) {
          console.log(
            `  - ${item.path} (${formatBytes(item.bytes)}, ${item.reason})`,
          );
        }
      }
      if (result.budgetViolations.length > 0) {
        console.log(
          pc.red(`\nBudget violations (${result.budgetViolations.length}):`),
        );
        for (const v of result.budgetViolations) {
          console.log(`  - ${v.path}: ${v.rule} = ${v.actual} (limit ${v.limit})`);
        }
      }
    }
    if (!result.ok) {
      process.exitCode = 1;
    }
  });

program
  .command('restore [patterns...]')
  .description('Restore original unoptimized images from backup directory')
  .option('-c, --config <path>', 'Path to imgopt.config.json')
  .option('--all', 'Restore all backed-up originals')
  .option('--dry-run', 'Preview restore without modifying files')
  .option('--delete-backup', 'Remove backup file after restoring')
  .option('--json', 'Output JSON result')
  .action(async (patterns: string[], opts) => {
    const result = await restoreOriginals({
      configPath: opts.config,
      patterns,
      all: Boolean(opts.all),
      dryRun: Boolean(opts.dryRun),
      deleteBackup: Boolean(opts.deleteBackup),
    });

    if (opts.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      for (const item of result.items) {
        if (item.status === 'restored') {
          console.log(
            `${pc.green('[restored]')} ${item.sourcePath} (${formatBytes(item.restoredBytes)})${item.removedOutputPath ? ` [removed ${item.removedOutputPath}]` : ''}`,
          );
        } else if (item.status === 'missing-backup') {
          console.log(
            `${pc.yellow('[missing-backup]')} ${item.sourcePath} (${item.backupPath})`,
          );
        }
      }
      console.log(
        `\n${result.dryRun ? 'Dry-run: ' : ''}Restored ${result.restoredCount} file(s), ${result.missingCount} missing backup(s).`,
      );
    }

    if (result.missingCount > 0) {
      process.exitCode = 1;
    }
  });

program
  .command('clean')
  .description(
    'Remove orphan original backups and stale manifest entries for deleted project files',
  )
  .option('-c, --config <path>', 'Path to imgopt.config.json')
  .option('--cache', 'Also remove older cached imgopt CLI binary versions')
  .option('--dry-run', 'Preview cleanup without deleting anything')
  .option('--json', 'Output JSON result')
  .action(async (opts) => {
    const result = await cleanProject({
      configPath: opts.config,
      dryRun: Boolean(opts.dryRun),
      cache: Boolean(opts.cache),
    });

    if (opts.json) {
      console.log(JSON.stringify(result, null, 2));
      return;
    }

    console.log(
      `${result.dryRun ? 'Dry-run cleanup:' : 'Cleanup complete:'}`,
    );
    console.log(
      `  Orphan backups removed:   ${result.removedBackups.length} (${formatBytes(result.reclaimedBytes)})`,
    );
    console.log(
      `  Stale manifest entries:   ${result.removedManifestEntries.length}`,
    );
    if (opts.cache) {
      console.log(
        `  Old CLI caches removed:   ${result.removedCacheVersions.length}`,
      );
    }
  });

program
  .command('inspect [path]')
  .description('Inspect image dimensions, format, channels, and metadata')
  .option('-c, --config <path>', 'Path to imgopt.config.json')
  .option('--json', 'Output JSON array')
  .action(async (targetPath: string | undefined, opts) => {
    const entries = await inspectProject({
      configPath: opts.config,
      targetPath,
    });
    if (opts.json) {
      console.log(JSON.stringify(entries, null, 2));
      return;
    }
    for (const item of entries) {
      if (item.error) {
        console.log(`${pc.red('[error]')} ${item.path}: ${item.error}`);
      } else {
        const dims = item.dimensions
          ? `${item.dimensions.width}x${item.dimensions.height}`
          : 'unknown';
        console.log(
          `${pc.cyan(item.path)}: ${item.format ?? 'unknown'}, ${dims}, ${formatBytes(item.byte_size ?? 0)}`,
        );
      }
    }
  });

program
  .command('doctor')
  .description('Diagnose configuration, imgopt CLI binary, backups, and manifest health')
  .option('-c, --config <path>', 'Path to imgopt.config.json')
  .option('--offline', 'Skip checking remote GitHub release version')
  .option('--json', 'Output JSON report')
  .action(async (opts) => {
    const report = await doctorProject({
      configPath: opts.config,
      checkRemote: !opts.offline,
    });

    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      for (const check of report.checks) {
        const icon =
          check.status === 'ok'
            ? pc.green('✔')
            : check.status === 'warn'
              ? pc.yellow('!')
              : pc.red('✖');
        console.log(`${icon} [${check.name}] ${check.message}`);
      }
    }
    if (!report.ok) {
      process.exitCode = 1;
    }
  });

const cliCmd = program
  .command('cli')
  .description('Manage and download the underlying imgopt CLI binary');

cliCmd
  .command('status')
  .description('Show resolved imgopt binary, cached versions, and latest release')
  .option('-c, --config <path>', 'Path to imgopt.config.json')
  .option('--offline', 'Skip querying GitHub Releases')
  .option('--json', 'Output JSON')
  .action(async (opts) => {
    const cliConfig = await tryLoadCliConfig(opts.config);
    const status = await getCliStatus(cliConfig, !opts.offline);
    if (opts.json) {
      console.log(JSON.stringify(status, null, 2));
      return;
    }
    console.log(`Repo:              ${status.repo}`);
    console.log(`Configured:        ${status.configuredVersion}`);
    console.log(
      `Installed:         ${status.installedTag ?? status.installedVersion ?? 'none'} (${status.source})`,
    );
    console.log(`Binary path:       ${status.resolvedBinPath ?? '-'}`);
    console.log(`Latest remote:     ${status.latestRemoteVersion ?? 'unknown'}`);
    console.log(
      `Update available:  ${status.updateAvailable ? pc.yellow('yes') : 'no'}`,
    );
    console.log(`Cache dir:         ${status.cacheDir}`);
    console.log(
      `Cached versions:   ${status.cachedVersions.length > 0 ? status.cachedVersions.join(', ') : 'none'}`,
    );
  });

cliCmd
  .command('update')
  .alias('download')
  .description('Download latest (or specific tag) imgopt CLI binary from GitHub Releases')
  .option('-c, --config <path>', 'Path to imgopt.config.json')
  .option('-v, --cli-version <tag>', 'Release tag to download (e.g. latest or v0.1.2)')
  .option('-f, --force', 'Force re-download even if version is already cached')
  .option('--json', 'Output JSON')
  .action(async (opts) => {
    const cliConfig = await tryLoadCliConfig(opts.config);
    const info = await downloadCliRelease({
      repo: cliConfig?.repo,
      version: opts.cliVersion ?? cliConfig?.version ?? 'latest',
      cacheDir: cliConfig?.cacheDir,
      downloadBaseUrl: cliConfig?.downloadBaseUrl,
      force: Boolean(opts.force),
    });

    if (opts.json) {
      console.log(JSON.stringify(info, null, 2));
      return;
    }

    console.log(
      `${pc.green('✔ imgopt ready:')} ${info.tag} (binary ${info.version}, ${info.source})`,
    );
    console.log(`  Path: ${info.binPath}`);
  });

cliCmd
  .command('path')
  .description('Ensure imgopt binary is available and print its executable path')
  .option('-c, --config <path>', 'Path to imgopt.config.json')
  .action(async (opts) => {
    const cliConfig = await tryLoadCliConfig(opts.config);
    const info = await ensureCli({ cliConfig });
    console.log(info.binPath);
  });

program.parseAsync(process.argv).catch((err: unknown) => {
  const msg = err instanceof Error ? err.message : String(err);
  console.error(pc.red(`Error: ${msg}`));
  process.exit(1);
});
