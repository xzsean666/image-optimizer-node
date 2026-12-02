import path from 'node:path';
import type { ManifestEntry, ManifestFile } from '../types.js';
import { fileExists, readJsonFile, writeJsonAtomic } from '../utils/fs.js';
import { resolveInsideRoot } from '../utils/path.js';

export function createEmptyManifest(): ManifestFile {
  return {
    version: 1,
    entries: {},
  };
}

export async function loadManifest(
  projectRoot: string,
  manifestRelPath: string,
): Promise<ManifestFile> {
  const absPath = resolveInsideRoot(projectRoot, manifestRelPath);
  if (!(await fileExists(absPath))) {
    return createEmptyManifest();
  }
  const parsed = await readJsonFile<ManifestFile>(absPath);
  if (!parsed || typeof parsed !== 'object' || parsed.version !== 1 || !parsed.entries) {
    throw new Error(`Invalid manifest schema in ${absPath}`);
  }
  return parsed;
}

export async function saveManifest(
  projectRoot: string,
  manifestRelPath: string,
  manifest: ManifestFile,
): Promise<string> {
  const absPath = resolveInsideRoot(projectRoot, manifestRelPath);
  const sortedEntries: Record<string, ManifestEntry> = {};
  for (const key of Object.keys(manifest.entries).sort()) {
    sortedEntries[key] = manifest.entries[key];
  }
  const ordered: ManifestFile = {
    version: 1,
    entries: sortedEntries,
  };
  await writeJsonAtomic(absPath, ordered);
  return path.relative(projectRoot, absPath);
}

export interface ManifestIndex {
  bySourcePath: Map<string, ManifestEntry>;
  byOutputPath: Map<string, ManifestEntry>;
}

export function buildManifestIndex(manifest: ManifestFile): ManifestIndex {
  const bySourcePath = new Map<string, ManifestEntry>();
  const byOutputPath = new Map<string, ManifestEntry>();
  for (const entry of Object.values(manifest.entries)) {
    bySourcePath.set(entry.sourcePath, entry);
    byOutputPath.set(entry.outputPath, entry);
  }
  return { bySourcePath, byOutputPath };
}

export function findEntryForDiskPath(
  index: ManifestIndex,
  relPath: string,
): ManifestEntry | undefined {
  return index.bySourcePath.get(relPath) ?? index.byOutputPath.get(relPath);
}
