import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { resolveReleaseAsset } from '../../src/cli-manager/platform.js';
import { normalizeConfig } from '../../src/config/loader.js';
import { partitionCollisionSafeBatches } from '../../src/core/runner.js';
import { scanProjectImages } from '../../src/core/scanner.js';

const tempDirs: string[] = [];

async function makeTempDir(): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'imgopt-node-scan-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const d = tempDirs.pop();
    if (d) await fs.rm(d, { recursive: true, force: true });
  }
});

describe('platform mapping, scanner, and collision-safe batching', () => {
  it('maps all 5 supported platforms to expected Image-Optimizer-Cli assets', () => {
    expect(resolveReleaseAsset('linux', 'x64').assetName).toBe(
      'imgopt-linux-x86_64.tar.gz',
    );
    expect(resolveReleaseAsset('linux', 'arm64').assetName).toBe(
      'imgopt-linux-aarch64.tar.gz',
    );
    expect(resolveReleaseAsset('darwin', 'x64').assetName).toBe(
      'imgopt-macos-x86_64.tar.gz',
    );
    expect(resolveReleaseAsset('darwin', 'arm64').assetName).toBe(
      'imgopt-macos-aarch64.tar.gz',
    );
    expect(resolveReleaseAsset('win32', 'x64').assetName).toBe(
      'imgopt-windows-x86_64.zip',
    );
    expect(() => resolveReleaseAsset('freebsd', 'x64')).toThrow(/Unsupported/);
  });

  it('scans supported images case-insensitively and ignores backup dir, svg, and node_modules', async () => {
    const root = await makeTempDir();
    await fs.mkdir(path.join(root, 'assets', 'nested'), { recursive: true });
    await fs.mkdir(path.join(root, 'assets', 'node_modules', 'pkg'), {
      recursive: true,
    });
    await fs.mkdir(path.join(root, 'raw-backup', 'assets'), {
      recursive: true,
    });

    await fs.writeFile(path.join(root, 'assets', 'Hero.PNG'), 'png');
    await fs.writeFile(path.join(root, 'assets', 'nested', 'photo.JPEG'), 'jpg');
    await fs.writeFile(path.join(root, 'assets', 'icon.svg'), '<svg/>');
    await fs.writeFile(path.join(root, 'assets', 'favicon.png'), 'ico');
    await fs.writeFile(
      path.join(root, 'assets', 'node_modules', 'pkg', 'dep.png'),
      'dep',
    );
    await fs.writeFile(
      path.join(root, 'raw-backup', 'assets', 'Hero.PNG'),
      'backup',
    );

    const cfg = normalizeConfig(
      {
        targets: [{ dir: 'assets' }, { dir: '.' }],
        backup: { enabled: true, dir: 'raw-backup' },
      },
      root,
    );
    const files = await scanProjectImages(root, cfg);
    const rels = files.map((f) => f.relPath);
    expect(rels).toEqual(['assets/Hero.PNG', 'assets/nested/photo.JPEG']);
  });

  it('splits stem collisions into separate batches when converting formats', () => {
    const tasks = [
      { relPath: 'assets/logo.png', sourceFileToOptimize: '/a/logo.png' },
      { relPath: 'assets/logo.jpg', sourceFileToOptimize: '/a/logo.jpg' },
      { relPath: 'assets/hero.png', sourceFileToOptimize: '/a/hero.png' },
    ];
    const batches = partitionCollisionSafeBatches(tasks, 'webp');
    expect(batches).toHaveLength(2);
    expect(batches[0].map((t) => t.relPath)).toEqual([
      'assets/logo.png',
      'assets/hero.png',
    ]);
    expect(batches[1].map((t) => t.relPath)).toEqual(['assets/logo.jpg']);
  });
});
