import fs from 'node:fs/promises';
import path from 'node:path';
import {
  CANDIDATE_ASSET_DIRS,
  DEFAULT_EXCLUDE_GLOBS,
  DEFAULT_INCLUDE_GLOBS,
  IGNORED_DIR_NAMES,
  SUPPORTED_IMAGE_EXTENSIONS,
} from '../constants.js';
import type { TargetConfig } from '../types.js';
import { fileExists, isDirectory, readJsonFile } from '../utils/fs.js';
import { toPosixPath } from '../utils/path.js';

export interface DetectedDirectory {
  dir: string;
  imageCount: number;
  source: 'standard' | 'monorepo' | 'custom';
}

export interface ProjectDetectionResult {
  projectRoot: string;
  stacks: string[];
  isMonorepo: boolean;
  detectedDirs: DetectedDirectory[];
  suggestedTargets: TargetConfig[];
}

interface PackageJsonShape {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  workspaces?: string[] | { packages?: string[] };
}

async function countImagesInDir(dirPath: string, maxDepth = 6): Promise<number> {
  let count = 0;

  async function walk(current: string, depth: number): Promise<void> {
    if (depth > maxDepth) return;
    let entries;
    try {
      entries = await fs.readdir(current, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith('.') || IGNORED_DIR_NAMES.has(entry.name)) {
        continue;
      }
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath, depth + 1);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (SUPPORTED_IMAGE_EXTENSIONS.has(ext)) {
          count += 1;
        }
      }
    }
  }

  await walk(dirPath, 0);
  return count;
}

async function detectStacks(projectRoot: string): Promise<{
  stacks: string[];
  isMonorepo: boolean;
  workspaceRoots: string[];
}> {
  const stacks = new Set<string>();
  let isMonorepo = false;
  const workspaceRoots: string[] = [];

  const pkgPath = path.join(projectRoot, 'package.json');
  if (await fileExists(pkgPath)) {
    try {
      const pkg = await readJsonFile<PackageJsonShape>(pkgPath);
      const deps = {
        ...(pkg.dependencies ?? {}),
        ...(pkg.devDependencies ?? {}),
      };
      if ('next' in deps) stacks.add('next');
      if ('nuxt' in deps) stacks.add('nuxt');
      if ('vite' in deps) stacks.add('vite');
      if ('astro' in deps) stacks.add('astro');
      if ('vitepress' in deps) stacks.add('vitepress');
      if ('@docusaurus/core' in deps) stacks.add('docusaurus');
      if ('@remix-run/react' in deps || 'react-router' in deps) stacks.add('remix');
      if ('svelte' in deps || '@sveltejs/kit' in deps) stacks.add('svelte');
      if ('vue' in deps) stacks.add('vue');
      if ('react' in deps) stacks.add('react');
      if ('react-native' in deps || 'expo' in deps) stacks.add('react-native');
      if ('electron' in deps) stacks.add('electron');
      if ('@tauri-apps/api' in deps) stacks.add('tauri');

      if (pkg.workspaces) {
        isMonorepo = true;
        const patterns = Array.isArray(pkg.workspaces)
          ? pkg.workspaces
          : (pkg.workspaces.packages ?? []);
        for (const p of patterns) {
          if (typeof p === 'string') workspaceRoots.push(p);
        }
      }
    } catch {
      // Ignore malformed package.json
    }
  }

  if (await fileExists(path.join(projectRoot, 'pnpm-workspace.yaml'))) {
    isMonorepo = true;
    workspaceRoots.push('apps/*', 'packages/*');
  }

  if (await fileExists(path.join(projectRoot, 'pubspec.yaml'))) {
    stacks.add('flutter');
  }
  if (
    (await fileExists(path.join(projectRoot, 'docs'))) ||
    (await fileExists(path.join(projectRoot, 'mkdocs.yml')))
  ) {
    stacks.add('docs');
  }
  if (stacks.size === 0) {
    stacks.add('general');
  }

  return {
    stacks: [...stacks],
    isMonorepo,
    workspaceRoots,
  };
}

async function expandWorkspaceParents(
  projectRoot: string,
  patterns: string[],
): Promise<string[]> {
  const bases = new Set<string>();
  const defaultGlobs = patterns.length > 0 ? patterns : ['apps/*', 'packages/*'];

  for (const rawPattern of defaultGlobs) {
    const clean = rawPattern.replace(/\/\*+$/, '').replace(/^\.\//, '');
    if (!clean || clean.includes('*') || clean.startsWith('!')) continue;
    const baseAbs = path.join(projectRoot, clean);
    if (!(await isDirectory(baseAbs))) continue;
    try {
      const entries = await fs.readdir(baseAbs, { withFileTypes: true });
      for (const entry of entries) {
        if (entry.isDirectory() && !entry.name.startsWith('.')) {
          bases.add(toPosixPath(path.join(clean, entry.name)));
        }
      }
    } catch {
      // Skip unreadable dirs
    }
  }

  return [...bases].sort();
}

function isNestedUnder(child: string, parent: string): boolean {
  if (child === parent) return true;
  if (parent === '.') return true;
  return child.startsWith(`${parent}/`);
}

export async function detectProject(
  projectRoot = process.cwd(),
  customDirs: string[] = [],
): Promise<ProjectDetectionResult> {
  const resolvedRoot = path.resolve(projectRoot);
  const { stacks, isMonorepo, workspaceRoots } = await detectStacks(resolvedRoot);

  const discovered = new Map<string, DetectedDirectory>();

  // 1. User explicitly provided directories
  for (const rawDir of customDirs) {
    const clean = toPosixPath(rawDir.trim()).replace(/^\.\//, '').replace(/\/+$/, '');
    if (!clean) continue;
    const abs = path.join(resolvedRoot, clean);
    const exists = await isDirectory(abs);
    const imageCount = exists ? await countImagesInDir(abs) : 0;
    discovered.set(clean, {
      dir: clean,
      imageCount,
      source: 'custom',
    });
  }

  // 2. Standard candidate directories at project root
  for (const candidate of CANDIDATE_ASSET_DIRS) {
    const abs = path.join(resolvedRoot, candidate.dir);
    if (!(await isDirectory(abs))) continue;
    const imageCount = await countImagesInDir(abs);
    if (imageCount === 0 && customDirs.length === 0) {
      // Keep common frontend roots like src/assets or public even if empty initially,
      // but only when they match detected stacks or are primary asset roots
      const isPrimaryRoot =
        candidate.dir === 'src/assets' ||
        candidate.dir === 'public' ||
        candidate.dir === 'assets' ||
        candidate.dir === 'static';
      if (!isPrimaryRoot) continue;
    }
    if (!discovered.has(candidate.dir)) {
      discovered.set(candidate.dir, {
        dir: candidate.dir,
        imageCount,
        source: 'standard',
      });
    }
  }

  // 3. Monorepo workspace asset folders
  if (isMonorepo) {
    const wsDirs = await expandWorkspaceParents(resolvedRoot, workspaceRoots);
    const subCandidates = ['src/assets', 'public', 'static', 'assets'];
    for (const ws of wsDirs) {
      for (const sub of subCandidates) {
        const rel = `${ws}/${sub}`;
        const abs = path.join(resolvedRoot, rel);
        if (!(await isDirectory(abs))) continue;
        const imageCount = await countImagesInDir(abs);
        if (imageCount > 0 && !discovered.has(rel)) {
          discovered.set(rel, {
            dir: rel,
            imageCount,
            source: 'monorepo',
          });
        }
      }
    }
  }

  // Deduplicate nested paths (e.g. if both "public" and "public/images" exist,
  // keep "public" unless custom-specified)
  const sortedAll = [...discovered.values()].sort((a, b) =>
    a.dir.localeCompare(b.dir),
  );
  const deduplicated: DetectedDirectory[] = [];
  for (const item of sortedAll) {
    const shadowedByParent = deduplicated.some(
      (parent) =>
        item.source !== 'custom' && isNestedUnder(item.dir, parent.dir),
    );
    if (!shadowedByParent) {
      deduplicated.push(item);
    }
  }

  const suggestedTargets: TargetConfig[] =
    deduplicated.length > 0
      ? deduplicated.map((d) => ({
          dir: d.dir,
          include: [...DEFAULT_INCLUDE_GLOBS],
          exclude: [...DEFAULT_EXCLUDE_GLOBS],
        }))
      : [
          {
            dir: 'assets',
            include: [...DEFAULT_INCLUDE_GLOBS],
            exclude: [...DEFAULT_EXCLUDE_GLOBS],
          },
        ];

  return {
    projectRoot: resolvedRoot,
    stacks,
    isMonorepo,
    detectedDirs: deduplicated,
    suggestedTargets,
  };
}
