import os from 'node:os';
import path from 'node:path';

export function toPosixPath(inputPath: string): string {
  return inputPath.split(path.sep).join('/');
}

export function normalizeRelativePosix(
  rootDir: string,
  targetPath: string,
): string {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(rootDir, targetPath);
  const rel = path.relative(resolvedRoot, resolvedTarget);
  if (
    rel === '..' ||
    rel.startsWith(`..${path.sep}`) ||
    path.isAbsolute(rel)
  ) {
    throw new Error(
      `Path "${targetPath}" escapes project root "${resolvedRoot}"`,
    );
  }
  return toPosixPath(rel);
}

export function resolveInsideRoot(
  rootDir: string,
  relPath: string,
): string {
  const resolvedRoot = path.resolve(rootDir);
  const resolvedTarget = path.resolve(resolvedRoot, relPath);
  const rel = path.relative(resolvedRoot, resolvedTarget);
  if (
    rel === '..' ||
    rel.startsWith(`..${path.sep}`) ||
    path.isAbsolute(rel)
  ) {
    throw new Error(
      `Path "${relPath}" escapes project root "${resolvedRoot}"`,
    );
  }
  return resolvedTarget;
}

export function expandHome(inputPath: string): string {
  if (inputPath === '~') {
    return os.homedir();
  }
  if (inputPath.startsWith('~/') || inputPath.startsWith('~\\')) {
    return path.join(os.homedir(), inputPath.slice(2));
  }
  return inputPath;
}

export function getDefaultCliCacheDir(): string {
  if (process.env.IMGOPT_CACHE_DIR) {
    return path.resolve(expandHome(process.env.IMGOPT_CACHE_DIR));
  }
  if (process.env.XDG_CACHE_HOME) {
    return path.join(expandHome(process.env.XDG_CACHE_HOME), 'imgopt-node', 'bin');
  }
  if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
    return path.join(process.env.LOCALAPPDATA, 'imgopt-node', 'Cache', 'bin');
  }
  return path.join(os.homedir(), '.cache', 'imgopt-node', 'bin');
}
