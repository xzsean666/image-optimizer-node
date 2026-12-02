import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { initProject } from '../../src/commands/init.js';
import { detectProject } from '../../src/config/detector.js';

const tempDirs: string[] = [];

async function makeTempDir(): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'imgopt-node-det-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    const d = tempDirs.pop();
    if (d) await fs.rm(d, { recursive: true, force: true });
  }
});

describe('project detection and init', () => {
  it('detects Vite + Next asset dirs and deduplicates nested folders', async () => {
    const root = await makeTempDir();
    await fs.writeFile(
      path.join(root, 'package.json'),
      JSON.stringify({ dependencies: { react: '^19.0.0' }, devDependencies: { vite: '^6.0.0' } }),
    );
    await fs.mkdir(path.join(root, 'src', 'assets'), { recursive: true });
    await fs.mkdir(path.join(root, 'public', 'images'), { recursive: true });
    await fs.writeFile(path.join(root, 'src', 'assets', 'hero.png'), 'fake');
    await fs.writeFile(path.join(root, 'public', 'images', 'bg.jpg'), 'fake');

    const detected = await detectProject(root);
    expect(detected.stacks).toContain('vite');
    expect(detected.stacks).toContain('react');
    const dirs = detected.suggestedTargets.map((t) => t.dir);
    expect(dirs).toEqual(['public', 'src/assets']);
  });

  it('detects monorepo workspace asset dirs and docs dirs', async () => {
    const root = await makeTempDir();
    await fs.writeFile(path.join(root, 'pnpm-workspace.yaml'), 'packages:\n  - apps/*\n');
    await fs.mkdir(path.join(root, 'apps', 'web', 'public'), { recursive: true });
    await fs.mkdir(path.join(root, 'docs', 'images'), { recursive: true });
    await fs.writeFile(path.join(root, 'apps', 'web', 'public', 'banner.webp'), 'fake');
    await fs.writeFile(path.join(root, 'docs', 'images', 'diagram.png'), 'fake');

    const detected = await detectProject(root);
    expect(detected.isMonorepo).toBe(true);
    expect(detected.stacks).toContain('docs');
    const dirs = detected.suggestedTargets.map((t) => t.dir);
    expect(dirs).toContain('apps/web/public');
    expect(dirs).toContain('docs/images');
  });

  it('initializes config, CI workflow template, and .gitignore', async () => {
    const root = await makeTempDir();
    await fs.mkdir(path.join(root, 'assets'), { recursive: true });
    await fs.writeFile(path.join(root, 'assets', 'pic.png'), 'fake');

    const res = await initProject({
      projectRoot: root,
      ci: true,
      gitignore: true,
      template: 'web',
    });

    const cfgRaw = JSON.parse(await fs.readFile(res.configPath, 'utf8'));
    expect(cfgRaw.targets[0].dir).toBe('assets');
    expect(cfgRaw.backup.enabled).toBe(true);
    expect(cfgRaw.backup.dir).toBe('.imgopt/originals');
    expect(cfgRaw.optimization.resize.maxWidth).toBe(2560);

    const workflow = await fs.readFile(
      path.join(root, '.github', 'workflows', 'optimize-images.yml'),
      'utf8',
    );
    expect(workflow).toContain('xzsean666/image-optimizer-node@main');

    const gitignore = await fs.readFile(path.join(root, '.gitignore'), 'utf8');
    expect(gitignore).toContain('.imgopt/originals/');
  });
});
