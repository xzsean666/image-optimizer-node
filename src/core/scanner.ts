import fs from 'node:fs/promises';
import path from 'node:path';
import picomatch from 'picomatch';
import {
  DEFAULT_EXCLUDE_GLOBS,
  DEFAULT_INCLUDE_GLOBS,
  IGNORED_DIR_NAMES,
  SUPPORTED_IMAGE_EXTENSIONS,
} from '../constants.js';
import type { ImgoptConfig } from '../types.js';
import { isDirectory } from '../utils/fs.js';
import { resolveInsideRoot, toPosixPath } from '../utils/path.js';

export interface ScannedImageFile {
  /** Path relative to project root (POSIX style, e.g. "src/assets/hero.png") */
  relPath: string;
  /** Absolute path on disk */
  absPath: string;
  /** File size in bytes */
  byteSize: number;
  /** Matched target dir relative to project root */
  targetDir: string;
}

function isSameOrInside(candidatePosix: string, parentPosix: string): boolean {
  const cleanParent = parentPosix.replace(/\/+$/, '');
  if (!cleanParent || cleanParent === '.') return false;
  return (
    candidatePosix === cleanParent ||
    candidatePosix.startsWith(`${cleanParent}/`)
  );
}

export async function scanProjectImages(
  projectRoot: string,
  config: ImgoptConfig,
  onlyRelPaths?: Set<string>,
): Promise<ScannedImageFile[]> {
  const seen = new Map<string, ScannedImageFile>();
  const backupDirPosix = toPosixPath(config.backup.dir).replace(/^\.\//, '');
  const manifestPosix = toPosixPath(config.manifest).replace(/^\.\//, '');

  for (const target of config.targets) {
    const targetDirAbs = resolveInsideRoot(projectRoot, target.dir);
    if (!(await isDirectory(targetDirAbs))) {
      continue;
    }

    const includePatterns =
      target.include && target.include.length > 0
        ? target.include
        : DEFAULT_INCLUDE_GLOBS;
    const excludePatterns =
      target.exclude !== undefined ? target.exclude : DEFAULT_EXCLUDE_GLOBS;

    const isIncluded = picomatch(includePatterns, { dot: false, nocase: true });
    const isExcluded =
      excludePatterns.length > 0
        ? picomatch(excludePatterns, { dot: true, nocase: true })
        : () => false;

    async function walk(currentAbs: string): Promise<void> {
      let entries;
      try {
        entries = await fs.readdir(currentAbs, { withFileTypes: true });
      } catch {
        return;
      }

      entries.sort((a, b) => a.name.localeCompare(b.name));

      for (const entry of entries) {
        if (entry.isSymbolicLink()) continue;
        if (entry.name.startsWith('.') || IGNORED_DIR_NAMES.has(entry.name)) {
          continue;
        }

        const absPath = path.join(currentAbs, entry.name);
        const relToProject = toPosixPath(path.relative(projectRoot, absPath));

        if (
          isSameOrInside(relToProject, backupDirPosix) ||
          relToProject === manifestPosix
        ) {
          continue;
        }

        if (entry.isDirectory()) {
          await walk(absPath);
          continue;
        }

        if (!entry.isFile()) continue;

        const ext = path.extname(entry.name).toLowerCase();
        if (!SUPPORTED_IMAGE_EXTENSIONS.has(ext)) {
          continue;
        }

        const relToTarget = toPosixPath(path.relative(targetDirAbs, absPath));
        if (!isIncluded(relToTarget) || isExcluded(relToTarget)) {
          continue;
        }

        if (onlyRelPaths && !onlyRelPaths.has(relToProject)) {
          continue;
        }

        if (!seen.has(relToProject)) {
          const stat = await fs.stat(absPath);
          seen.set(relToProject, {
            relPath: relToProject,
            absPath,
            byteSize: stat.size,
            targetDir: target.dir,
          });
        }
      }
    }

    await walk(targetDirAbs);
  }

  return [...seen.values()].sort((a, b) => a.relPath.localeCompare(b.relPath));
}
