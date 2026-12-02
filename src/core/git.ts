import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { toPosixPath } from '../utils/path.js';

const execFileAsync = promisify(execFile);

export async function isGitRepo(projectRoot: string): Promise<boolean> {
  try {
    await execFileAsync('git', ['rev-parse', '--is-inside-work-tree'], {
      cwd: projectRoot,
    });
    return true;
  } catch {
    return false;
  }
}

export async function getStagedImagePaths(
  projectRoot: string,
): Promise<Set<string>> {
  const { stdout } = await execFileAsync(
    'git',
    ['diff', '--cached', '--name-only', '--diff-filter=ACM', '-z'],
    { cwd: projectRoot },
  );
  const files = stdout
    .split('\0')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => toPosixPath(p));
  return new Set(files);
}

export async function gitAddFiles(
  projectRoot: string,
  relPaths: string[],
): Promise<void> {
  if (relPaths.length === 0) return;
  // Filter out paths ignored by .gitignore so git add never fails on ignored backup/manifest files
  const nonIgnored: string[] = [];
  for (const rel of relPaths) {
    try {
      await execFileAsync('git', ['check-ignore', '-q', rel], {
        cwd: projectRoot,
      });
      // Exit 0 means ignored by .gitignore
    } catch {
      // Non-zero means NOT ignored -> safe to stage
      nonIgnored.push(rel);
    }
  }
  if (nonIgnored.length > 0) {
    await execFileAsync('git', ['add', '--', ...nonIgnored], {
      cwd: projectRoot,
    });
  }
}
