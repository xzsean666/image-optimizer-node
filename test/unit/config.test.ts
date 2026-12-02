import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  computeOptimizationConfigHash,
  normalizeConfig,
  resolveEffectiveOptimization,
} from '../../src/config/loader.js';
import type { UserImgoptConfig } from '../../src/types.js';

describe('config loader and normalization', () => {
  const root = '/tmp/sample-project';

  it('applies safe defaults with backup enabled at .imgopt/originals', () => {
    const raw: UserImgoptConfig = {
      targets: [{ dir: 'src/assets/' }],
    };
    const cfg = normalizeConfig(raw, root);

    expect(cfg.version).toBe(1);
    expect(cfg.backup.enabled).toBe(true);
    expect(cfg.backup.dir).toBe('.imgopt/originals');
    expect(cfg.backup.strategy).toBe('preserve-first');
    expect(cfg.manifest).toBe('.imgopt/manifest.json');
    expect(cfg.targets[0].dir).toBe('src/assets');
    expect(cfg.optimization.format).toBe('preserve');
    expect(cfg.optimization.preset).toBe('balanced');
    expect(cfg.optimization.quality).toBe(0.95);
    expect(cfg.optimization.effort).toBe(5);
    expect(cfg.optimization.resize).toBeUndefined();
  });

  it('allows disabling backup and customizing backup dir', () => {
    const cfg = normalizeConfig(
      {
        targets: [{ dir: 'public' }],
        backup: { enabled: false, dir: 'raw-originals' },
      },
      root,
    );
    expect(cfg.backup.enabled).toBe(false);
    expect(cfg.backup.dir).toBe('raw-originals');
  });

  it('does not force balanced quality 0.95 when preset is maximum without quality', () => {
    const cfg = normalizeConfig(
      {
        targets: [{ dir: 'public' }],
        optimization: { preset: 'maximum' },
      },
      root,
    );
    expect(cfg.optimization.preset).toBe('maximum');
    expect(cfg.optimization.quality).toBeUndefined();
    expect(cfg.optimization.effort).toBeUndefined();
  });

  it('resolves per-glob rules and respects preset inheritance', () => {
    const cfg = normalizeConfig(
      {
        targets: [{ dir: 'public' }],
        optimization: {
          preset: 'balanced',
          quality: 0.95,
          effort: 5,
          format: 'preserve',
        },
        rules: [
          {
            match: 'public/banners/**',
            optimization: {
              format: 'webp',
              resize: { maxWidth: 1920 },
            },
          },
          {
            match: 'public/thumbs/**',
            optimization: {
              preset: 'aggressive',
            },
          },
        ],
      },
      root,
    );

    const bannerOpt = resolveEffectiveOptimization(
      cfg,
      'public/banners/hero.png',
    );
    expect(bannerOpt.format).toBe('webp');
    expect(bannerOpt.quality).toBe(0.95);
    expect(bannerOpt.resize?.maxWidth).toBe(1920);
    expect(bannerOpt.resize?.mode).toBe('scale-down');

    const thumbOpt = resolveEffectiveOptimization(cfg, 'public/thumbs/t1.jpg');
    expect(thumbOpt.preset).toBe('aggressive');
    expect(thumbOpt.quality).toBeUndefined();
  });

  it('computes configHash independent of concurrency', () => {
    const cfgA = normalizeConfig(
      { targets: [{ dir: 'public' }], optimization: { concurrency: 2 } },
      root,
    );
    const cfgB = normalizeConfig(
      { targets: [{ dir: 'public' }], optimization: { concurrency: 16 } },
      root,
    );
    expect(computeOptimizationConfigHash(cfgA.optimization)).toBe(
      computeOptimizationConfigHash(cfgB.optimization),
    );

    const cfgC = normalizeConfig(
      { targets: [{ dir: 'public' }], optimization: { quality: 0.88 } },
      root,
    );
    expect(computeOptimizationConfigHash(cfgA.optimization)).not.toBe(
      computeOptimizationConfigHash(cfgC.optimization),
    );
  });

  it('rejects path traversal in targets, backup dir, and manifest', () => {
    expect(() =>
      normalizeConfig({ targets: [{ dir: '../outside' }] }, root),
    ).toThrow(/escapes/);
    expect(() =>
      normalizeConfig(
        {
          targets: [{ dir: 'public' }],
          backup: { dir: '../../escape' },
        },
        root,
      ),
    ).toThrow(/escapes/);
    expect(() =>
      normalizeConfig(
        {
          targets: [{ dir: 'public' }],
          manifest: path.join('..', 'manifest.json'),
        },
        root,
      ),
    ).toThrow(/escapes/);
  });
});
