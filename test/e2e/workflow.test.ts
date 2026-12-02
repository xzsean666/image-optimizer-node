import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { checkProject } from '../../src/commands/check.js';
import { cleanProject } from '../../src/commands/clean.js';
import { doctorProject } from '../../src/commands/doctor.js';
import { initProject } from '../../src/commands/init.js';
import { inspectProject } from '../../src/commands/inspect.js';
import { optimizeProject } from '../../src/commands/optimize.js';
import { restoreOriginals } from '../../src/commands/restore.js';
import { loadConfig, saveConfig } from '../../src/config/loader.js';
import { sha256File } from '../../src/core/hash.js';
import { fileExists } from '../../src/utils/fs.js';

const execFileAsync = promisify(execFile);

const FIXTURES_DIR = path.resolve(__dirname, '..', 'fixtures');
const LOCAL_RUST_BIN = '/ssd0/git/Image-Optimizer-Cli/target/release/imgopt';

const tempDirs: string[] = [];

async function makeTempProject(): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'imgopt-node-e2e-'));
  tempDirs.push(dir);
  return dir;
}

async function seedProjectImages(root: string): Promise<void> {
  await fs.mkdir(path.join(root, 'src', 'assets'), { recursive: true });
  await fs.mkdir(path.join(root, 'public'), { recursive: true });
  await fs.writeFile(
    path.join(root, 'package.json'),
    JSON.stringify({ name: 'demo-app', devDependencies: { vite: '^6.0.0' } }),
  );
  await fs.copyFile(
    path.join(FIXTURES_DIR, 'dog.jpeg'),
    path.join(root, 'src', 'assets', 'dog.jpeg'),
  );
  await fs.copyFile(
    path.join(FIXTURES_DIR, 'sample_graphic.png'),
    path.join(root, 'src', 'assets', 'sample_graphic.png'),
  );
  await fs.writeFile(
    path.join(root, 'src', 'assets', 'logo.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>',
  );
  await fs.copyFile(
    path.join(FIXTURES_DIR, 'sample_photo.jpg'),
    path.join(root, 'public', 'sample_photo.jpg'),
  );
  await fs.copyFile(
    path.join(FIXTURES_DIR, 'sample_grid.webp'),
    path.join(root, 'public', 'sample_grid.webp'),
  );
  // Excluded by default favicon pattern
  await fs.copyFile(
    path.join(FIXTURES_DIR, 'sample_graphic.png'),
    path.join(root, 'public', 'favicon.png'),
  );
}

beforeAll(async () => {
  if (!process.env.IMGOPT_BIN && (await fileExists(LOCAL_RUST_BIN))) {
    process.env.IMGOPT_BIN = LOCAL_RUST_BIN;
  }
});

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) await fs.rm(dir, { recursive: true, force: true });
  }
});

describe('image-optimizer-node end-to-end workflow', () => {
  it('handles init, dry-run, optimize with backup, idempotent re-run, config change from backup, restore, and clean', async () => {
    const root = await makeTempProject();
    await seedProjectImages(root);

    const origDogHash = await sha256File(
      path.join(root, 'src', 'assets', 'dog.jpeg'),
    );
    const origPngHash = await sha256File(
      path.join(root, 'src', 'assets', 'sample_graphic.png'),
    );

    // 1. Init
    const initRes = await initProject({ projectRoot: root, ci: true });
    expect(initRes.config.targets.map((t) => t.dir)).toEqual([
      'public',
      'src/assets',
    ]);
    expect(initRes.config.backup.enabled).toBe(true);
    expect(initRes.config.backup.dir).toBe('.imgopt/originals');

    // 2. Dry-run should not write manifest or backups or mutate files
    const dryRunReport = await optimizeProject({
      projectRoot: root,
      dryRun: true,
    });
    expect(dryRunReport.summary.dryRun).toBe(true);
    expect(dryRunReport.summary.totalScanned).toBe(4);
    expect(
      await fileExists(path.join(root, '.imgopt', 'manifest.json')),
    ).toBe(false);
    expect(
      await fileExists(
        path.join(root, '.imgopt', 'originals', 'src', 'assets', 'dog.jpeg'),
      ),
    ).toBe(false);

    // 3. First real optimize run
    const firstReport = await optimizeProject({ projectRoot: root });
    expect(firstReport.summary.failed).toBe(0);
    expect(firstReport.summary.totalScanned).toBe(4);
    expect(firstReport.summary.optimized).toBeGreaterThanOrEqual(2);
    expect(firstReport.summary.savedBytes).toBeGreaterThan(0);

    // .jpeg extension preserved!
    expect(await fileExists(path.join(root, 'src', 'assets', 'dog.jpeg'))).toBe(
      true,
    );
    // .svg and favicon.png untouched!
    expect(await fileExists(path.join(root, 'src', 'assets', 'logo.svg'))).toBe(
      true,
    );
    expect(
      await fileExists(path.join(root, '.imgopt', 'originals', 'public', 'favicon.png')),
    ).toBe(false);

    // Original backups match exact original SHA-256
    const backupDogHash = await sha256File(
      path.join(root, '.imgopt', 'originals', 'src', 'assets', 'dog.jpeg'),
    );
    expect(backupDogHash).toBe(origDogHash);

    // 4. Second run must NEVER reprocess anything
    const secondReport = await optimizeProject({ projectRoot: root });
    expect(secondReport.summary.optimized).toBe(0);
    expect(secondReport.summary.reoptimizedFromBackup).toBe(0);
    expect(secondReport.summary.skippedCached).toBe(4);

    // Check command passes cleanly
    const checkOk = await checkProject({ projectRoot: root });
    expect(checkOk.ok).toBe(true);
    expect(checkOk.pending).toHaveLength(0);

    // 5. Inspect works on target
    const inspected = await inspectProject({
      projectRoot: root,
      targetPath: 'src/assets/dog.jpeg',
    });
    expect(inspected).toHaveLength(1);
    expect(inspected[0].dimensions?.width).toBeGreaterThan(0);

    // 6. Change config (quality -> 0.85, format -> webp) => reoptimize from lossless backups!
    const loaded = await loadConfig(root);
    loaded.config.optimization.quality = 0.85;
    loaded.config.optimization.format = 'webp';
    await saveConfig(loaded.configPath, loaded.config);

    const checkChanged = await checkProject({ projectRoot: root });
    expect(checkChanged.ok).toBe(false);
    expect(
      checkChanged.pending.some((p) => p.reason === 'config-changed-with-backup'),
    ).toBe(true);

    const reoptReport = await optimizeProject({ projectRoot: root });
    expect(reoptReport.summary.failed).toBe(0);
    expect(reoptReport.summary.reoptimizedFromBackup).toBeGreaterThanOrEqual(1);
    expect(
      await fileExists(path.join(root, 'src', 'assets', 'sample_graphic.webp')),
    ).toBe(true);
    expect(
      await fileExists(path.join(root, 'src', 'assets', 'sample_graphic.png')),
    ).toBe(false);

    // Immediate run after format change must STILL skip (no reprocessing!)
    const thirdReport = await optimizeProject({ projectRoot: root });
    expect(thirdReport.summary.optimized).toBe(0);
    expect(thirdReport.summary.reoptimizedFromBackup).toBe(0);
    expect(thirdReport.summary.skippedCached).toBe(4);

    // 7. Restore originals
    const restoreRes = await restoreOriginals({
      projectRoot: root,
      all: true,
    });
    expect(restoreRes.restoredCount).toBeGreaterThanOrEqual(2);
    expect(
      await fileExists(path.join(root, 'src', 'assets', 'sample_graphic.png')),
    ).toBe(true);
    expect(
      await fileExists(path.join(root, 'src', 'assets', 'sample_graphic.webp')),
    ).toBe(false);
    expect(
      await sha256File(path.join(root, 'src', 'assets', 'sample_graphic.png')),
    ).toBe(origPngHash);

    // 8. Re-optimize (still format=webp), verify clean preserves backup while dog.webp exists,
    // then delete dog.webp and verify clean removes orphan backup and stale manifest entry
    await optimizeProject({ projectRoot: root });
    expect(
      await fileExists(path.join(root, 'src', 'assets', 'dog.webp')),
    ).toBe(true);

    const cleanWhileUsed = await cleanProject({ projectRoot: root });
    expect(cleanWhileUsed.removedBackups).toEqual([]);

    await fs.rm(path.join(root, 'src', 'assets', 'dog.webp'));

    const cleanRes = await cleanProject({ projectRoot: root });
    expect(cleanRes.removedBackups).toContain(
      '.imgopt/originals/src/assets/dog.jpeg',
    );
    expect(cleanRes.removedManifestEntries).toContain('src/assets/dog.jpeg');

    const doctor = await doctorProject({ projectRoot: root, checkRemote: false });
    expect(doctor.ok).toBe(true);
  });

  it('executes built CLI entrypoint end-to-end (init, optimize, check, doctor)', async () => {
    const cliDist = path.resolve(__dirname, '..', '..', 'dist', 'cli.js');
    if (!(await fileExists(cliDist))) {
      return;
    }

    const root = await makeTempProject();
    await seedProjectImages(root);

    const initOut = await execFileAsync(
      process.execPath,
      [cliDist, 'init', '--json'],
      { cwd: root },
    );
    const initJson = JSON.parse(initOut.stdout);
    expect(initJson.config.backup.dir).toBe('.imgopt/originals');

    const optOut = await execFileAsync(
      process.execPath,
      [cliDist, 'optimize', '--json'],
      { cwd: root },
    );
    const optJson = JSON.parse(optOut.stdout);
    expect(optJson.summary.failed).toBe(0);
    expect(optJson.summary.optimized).toBeGreaterThanOrEqual(2);

    const checkOut = await execFileAsync(
      process.execPath,
      [cliDist, 'check', '--json'],
      { cwd: root },
    );
    const checkJson = JSON.parse(checkOut.stdout);
    expect(checkJson.ok).toBe(true);

    const doctorOut = await execFileAsync(
      process.execPath,
      [cliDist, 'doctor', '--offline', '--json'],
      { cwd: root },
    );
    const doctorJson = JSON.parse(doctorOut.stdout);
    expect(doctorJson.ok).toBe(true);
  });

  it('protects already-optimized images when backup is disabled and config changes', async () => {
    const root = await makeTempProject();
    await seedProjectImages(root);

    await initProject({ projectRoot: root, backup: false });
    const first = await optimizeProject({ projectRoot: root });
    expect(first.summary.optimized).toBeGreaterThan(0);
    expect(
      await fileExists(path.join(root, '.imgopt', 'originals')),
    ).toBe(false);

    // Change quality without backups: must skip already-optimized files!
    const loaded = await loadConfig(root);
    loaded.config.optimization.quality = 0.8;
    await saveConfig(loaded.configPath, loaded.config);

    const second = await optimizeProject({ projectRoot: root });
    expect(second.summary.optimized).toBe(0);
    expect(second.summary.skippedConfigChangedNoBackup).toBeGreaterThan(0);
  });

  it('optimizes only Git-staged images when --staged is enabled', async () => {
    const root = await makeTempProject();
    await seedProjectImages(root);

    await execFileAsync('git', ['init'], { cwd: root });
    await execFileAsync('git', ['config', 'user.email', 'test@example.com'], {
      cwd: root,
    });
    await execFileAsync('git', ['config', 'user.name', 'Test User'], {
      cwd: root,
    });

    await initProject({ projectRoot: root });
    // Stage ONLY src/assets/dog.jpeg (leave public/sample_photo.jpg unstaged)
    await execFileAsync(
      'git',
      ['add', 'imgopt.config.json', 'src/assets/dog.jpeg'],
      { cwd: root },
    );

    const stagedReport = await optimizeProject({
      projectRoot: root,
      staged: true,
    });
    expect(stagedReport.summary.totalScanned).toBe(1);
    expect(stagedReport.items[0].sourcePath).toBe('src/assets/dog.jpeg');
  });
});
