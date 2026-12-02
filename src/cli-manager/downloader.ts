import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import AdmZip from 'adm-zip';
import * as tar from 'tar';
import { DEFAULT_CLI_REPO, LATEST_CACHE_TTL_MS } from '../constants.js';
import type { CliBinaryInfo, CliConfig, CliStatusReport } from '../types.js';
import { fileExists, isFile, readJsonFile, writeJsonAtomic } from '../utils/fs.js';
import { expandHome, getDefaultCliCacheDir } from '../utils/path.js';
import { proxyFetch } from '../utils/http.js';
import { resolveReleaseAsset } from './platform.js';

const execFileAsync = promisify(execFile);

interface LatestMetaCache {
  repo: string;
  tag: string;
  checkedAt: number;
}

export interface EnsureCliOptions {
  cliConfig?: Partial<CliConfig>;
  forceUpdate?: boolean;
  versionOverride?: string;
}

function getAuthHeaders(): Record<string, string> {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  const headers: Record<string, string> = {
    'User-Agent': 'image-optimizer-node',
    Accept: 'application/vnd.github+json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export function resolveCacheDir(cliConfig?: Partial<CliConfig>): string {
  if (cliConfig?.cacheDir) {
    return path.resolve(expandHome(cliConfig.cacheDir));
  }
  return getDefaultCliCacheDir();
}

export async function probeBinaryVersion(binPath: string): Promise<string> {
  const { stdout, stderr } = await execFileAsync(binPath, ['--version'], {
    timeout: 10_000,
  });
  const text = `${stdout}\n${stderr}`.trim();
  const match = text.match(/(\d+\.\d+\.\d+(?:[-+][\w.]+)?)/);
  return match ? `v${match[1]}` : text || 'unknown';
}

async function isScriptWrapper(filePath: string): Promise<boolean> {
  if (filePath.includes(`${path.sep}node_modules${path.sep}.bin${path.sep}`)) {
    return true;
  }
  try {
    const handle = await fs.open(filePath, 'r');
    try {
      const buf = Buffer.alloc(64);
      const { bytesRead } = await handle.read(buf, 0, 64, 0);
      if (bytesRead >= 2 && buf[0] === 0x23 && buf[1] === 0x21) {
        const header = buf.subarray(0, bytesRead).toString('utf8');
        if (header.includes('node')) {
          return true;
        }
      }
    } finally {
      await handle.close();
    }
  } catch {
    return false;
  }
  return false;
}

async function findBinaryOnPath(binaryName: string): Promise<string | null> {
  const pathEnv = process.env.PATH ?? '';
  const dirs = pathEnv.split(path.delimiter).filter(Boolean);
  for (const dir of dirs) {
    const candidate = path.join(dir, binaryName);
    if ((await isFile(candidate)) && !(await isScriptWrapper(candidate))) {
      return candidate;
    }
  }
  return null;
}

export async function fetchLatestReleaseTag(repo: string): Promise<string> {
  // Fast path: follow no redirects on /releases/latest to avoid GitHub API unauthenticated rate limits
  const redirectUrl = `https://github.com/${repo}/releases/latest`;
  try {
    const res = await proxyFetch(redirectUrl, {
      method: 'HEAD',
      redirect: 'manual',
      headers: { 'User-Agent': 'image-optimizer-node' },
    });
    const location = res.headers.get('location');
    if (location) {
      const match = location.match(/\/releases\/tag\/([^/?#]+)/);
      if (match?.[1]) {
        return match[1];
      }
    }
  } catch {
    // Fall through to GitHub REST API
  }

  const apiUrl = `https://api.github.com/repos/${repo}/releases/latest`;
  const apiRes = await proxyFetch(apiUrl, { headers: getAuthHeaders() });
  if (!apiRes.ok) {
    throw new Error(
      `Failed to query latest release for ${repo} (HTTP ${apiRes.status})`,
    );
  }
  const data = (await apiRes.json()) as { tag_name?: string };
  if (!data.tag_name) {
    throw new Error(`No tag_name found in latest release response for ${repo}`);
  }
  return data.tag_name;
}

export async function listCachedVersions(cacheDir: string): Promise<string[]> {
  try {
    const entries = await fs.readdir(cacheDir, { withFileTypes: true });
    const spec = resolveReleaseAsset();
    const versions: string[] = [];
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const binCandidate = path.join(cacheDir, entry.name, spec.binaryName);
      if (await isFile(binCandidate)) {
        versions.push(entry.name);
      }
    }
    return versions.sort();
  } catch {
    return [];
  }
}

function parseSha256Text(text: string): string {
  const match = text.match(/\b([a-fA-F0-9]{64})\b/);
  if (!match?.[1]) {
    throw new Error(`Unable to parse SHA-256 checksum from: ${text.trim()}`);
  }
  return match[1].toLowerCase();
}

async function downloadBuffer(url: string): Promise<Buffer> {
  const res = await proxyFetch(url, {
    redirect: 'follow',
    headers: { 'User-Agent': 'image-optimizer-node' },
  });
  if (!res.ok) {
    throw new Error(`Download failed from ${url} (HTTP ${res.status})`);
  }
  const ab = await res.arrayBuffer();
  return Buffer.from(ab);
}

async function findExtractedBinary(
  rootDir: string,
  binaryName: string,
  depth = 0,
): Promise<string | null> {
  if (depth > 3) return null;
  const entries = await fs.readdir(rootDir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(rootDir, entry.name);
    if (entry.isFile() && entry.name === binaryName) {
      return full;
    }
    if (entry.isDirectory()) {
      const nested = await findExtractedBinary(full, binaryName, depth + 1);
      if (nested) return nested;
    }
  }
  return null;
}

export async function downloadCliRelease(options: {
  repo?: string;
  version?: string;
  cacheDir?: string;
  downloadBaseUrl?: string;
  force?: boolean;
}): Promise<CliBinaryInfo> {
  const repo = options.repo ?? DEFAULT_CLI_REPO;
  const cacheDir = options.cacheDir ?? getDefaultCliCacheDir();
  const assetSpec = resolveReleaseAsset();

  const requestedVersion = options.version ?? 'latest';
  const resolvedTag =
    requestedVersion === 'latest'
      ? await fetchLatestReleaseTag(repo)
      : requestedVersion.startsWith('v')
        ? requestedVersion
        : `v${requestedVersion}`;

  const versionDir = path.join(cacheDir, resolvedTag);
  const targetBinPath = path.join(versionDir, assetSpec.binaryName);

  if (!options.force && (await isFile(targetBinPath))) {
    const actualVer = await probeBinaryVersion(targetBinPath);
    if (requestedVersion === 'latest') {
      await writeJsonAtomic(path.join(cacheDir, 'latest-meta.json'), {
        repo,
        tag: resolvedTag,
        checkedAt: Date.now(),
      } satisfies LatestMetaCache);
    }
    return {
      binPath: targetBinPath,
      tag: resolvedTag,
      version: actualVer,
      source: 'cache',
      cacheDir,
    };
  }

  const baseUrl = (
    options.downloadBaseUrl ??
    process.env.IMGOPT_DOWNLOAD_BASE_URL ??
    `https://github.com/${repo}/releases/download`
  ).replace(/\/+$/, '');

  const archiveUrl = `${baseUrl}/${resolvedTag}/${assetSpec.assetName}`;
  const checksumUrl = `${baseUrl}/${resolvedTag}/${assetSpec.checksumAssetName}`;

  const [archiveBytes, checksumBytes] = await Promise.all([
    downloadBuffer(archiveUrl),
    downloadBuffer(checksumUrl),
  ]);

  const expectedHash = parseSha256Text(checksumBytes.toString('utf8'));
  const actualHash = crypto
    .createHash('sha256')
    .update(archiveBytes)
    .digest('hex');

  if (actualHash !== expectedHash) {
    throw new Error(
      `SHA-256 verification failed for ${assetSpec.assetName}: expected ${expectedHash}, got ${actualHash}`,
    );
  }

  const tempExtractDir = path.join(
    cacheDir,
    `.tmp-extract-${resolvedTag}-${process.pid}-${crypto.randomUUID()}`,
  );
  await fs.mkdir(tempExtractDir, { recursive: true });
  await fs.mkdir(versionDir, { recursive: true });

  try {
    if (assetSpec.archiveType === 'tar.gz') {
      const archivePath = path.join(tempExtractDir, assetSpec.assetName);
      await fs.writeFile(archivePath, archiveBytes);
      await tar.x({
        file: archivePath,
        cwd: tempExtractDir,
      });
    } else {
      const zip = new AdmZip(archiveBytes);
      zip.extractAllTo(tempExtractDir, true);
    }

    const extractedBin = await findExtractedBinary(
      tempExtractDir,
      assetSpec.binaryName,
    );
    if (!extractedBin) {
      throw new Error(
        `Archive ${assetSpec.assetName} did not contain expected binary "${assetSpec.binaryName}"`,
      );
    }

    const tempTargetBin = `${targetBinPath}.tmp-${process.pid}`;
    await fs.copyFile(extractedBin, tempTargetBin);
    if (process.platform !== 'win32') {
      await fs.chmod(tempTargetBin, 0o755);
    }
    await fs.rename(tempTargetBin, targetBinPath);
  } finally {
    await fs.rm(tempExtractDir, { recursive: true, force: true }).catch(() => {});
  }

  const verifiedVersion = await probeBinaryVersion(targetBinPath);

  if (requestedVersion === 'latest') {
    await writeJsonAtomic(path.join(cacheDir, 'latest-meta.json'), {
      repo,
      tag: resolvedTag,
      checkedAt: Date.now(),
    } satisfies LatestMetaCache);
  }

  return {
    binPath: targetBinPath,
    tag: resolvedTag,
    version: verifiedVersion,
    source: 'downloaded',
    cacheDir,
  };
}

export async function ensureCli(
  options: EnsureCliOptions = {},
): Promise<CliBinaryInfo> {
  const cliConfig: CliConfig = {
    repo: options.cliConfig?.repo ?? DEFAULT_CLI_REPO,
    version:
      options.versionOverride ?? options.cliConfig?.version ?? 'latest',
    autoDownload: options.cliConfig?.autoDownload ?? true,
    autoUpdate: options.cliConfig?.autoUpdate ?? false,
    cacheDir: options.cliConfig?.cacheDir,
    binPath: options.cliConfig?.binPath,
    downloadBaseUrl: options.cliConfig?.downloadBaseUrl,
  };

  const cacheDir = resolveCacheDir(cliConfig);
  const assetSpec = resolveReleaseAsset();

  // 1. Explicit env override
  if (!options.forceUpdate && process.env.IMGOPT_BIN) {
    const envBin = path.resolve(expandHome(process.env.IMGOPT_BIN));
    if (!(await isFile(envBin))) {
      throw new Error(`IMGOPT_BIN points to a missing file: ${envBin}`);
    }
    const version = await probeBinaryVersion(envBin);
    return { binPath: envBin, tag: version, version, source: 'env', cacheDir };
  }

  // 2. Explicit config binPath override
  if (!options.forceUpdate && cliConfig.binPath) {
    const cfgBin = path.resolve(expandHome(cliConfig.binPath));
    if (!(await isFile(cfgBin))) {
      throw new Error(`cli.binPath points to a missing file: ${cfgBin}`);
    }
    const version = await probeBinaryVersion(cfgBin);
    return { binPath: cfgBin, tag: version, version, source: 'config', cacheDir };
  }

  const shouldCheckRemote =
    options.forceUpdate || (cliConfig.version === 'latest' && cliConfig.autoUpdate);

  // 3. Specific tag requested -> check local cache first
  if (cliConfig.version !== 'latest') {
    const tag = cliConfig.version.startsWith('v')
      ? cliConfig.version
      : `v${cliConfig.version}`;
    const cachedPath = path.join(cacheDir, tag, assetSpec.binaryName);
    if (!options.forceUpdate && (await isFile(cachedPath))) {
      const version = await probeBinaryVersion(cachedPath);
      return { binPath: cachedPath, tag, version, source: 'cache', cacheDir };
    }
    if (cliConfig.autoDownload) {
      return downloadCliRelease({
        repo: cliConfig.repo,
        version: tag,
        cacheDir,
        downloadBaseUrl: cliConfig.downloadBaseUrl,
        force: options.forceUpdate,
      });
    }
  } else {
    // 4. 'latest' requested -> check recent latest-meta.json cache if not forcing update
    const metaPath = path.join(cacheDir, 'latest-meta.json');
    if (!shouldCheckRemote && (await fileExists(metaPath))) {
      try {
        const meta = await readJsonFile<LatestMetaCache>(metaPath);
        if (
          meta.repo === cliConfig.repo &&
          Date.now() - meta.checkedAt < LATEST_CACHE_TTL_MS
        ) {
          const cachedPath = path.join(
            cacheDir,
            meta.tag,
            assetSpec.binaryName,
          );
          if (await isFile(cachedPath)) {
            const version = await probeBinaryVersion(cachedPath);
            return {
              binPath: cachedPath,
              tag: meta.tag,
              version,
              source: 'cache',
              cacheDir,
            };
          }
        }
      } catch {
        // Ignore corrupt meta cache
      }
    }

    if (cliConfig.autoDownload || options.forceUpdate) {
      try {
        return await downloadCliRelease({
          repo: cliConfig.repo,
          version: 'latest',
          cacheDir,
          downloadBaseUrl: cliConfig.downloadBaseUrl,
          force: options.forceUpdate,
        });
      } catch (err) {
        // Offline graceful fallback to most recent cached version
        const cachedVersions = await listCachedVersions(cacheDir);
        const latestCached = cachedVersions[cachedVersions.length - 1];
        if (latestCached && !options.forceUpdate) {
          const fallbackBin = path.join(
            cacheDir,
            latestCached,
            assetSpec.binaryName,
          );
          const version = await probeBinaryVersion(fallbackBin);
          return {
            binPath: fallbackBin,
            tag: latestCached,
            version,
            source: 'cache',
            cacheDir,
          };
        }
        throw err;
      }
    }
  }

  // 5. System PATH fallback
  const pathBin = await findBinaryOnPath(assetSpec.binaryName);
  if (pathBin) {
    const version = await probeBinaryVersion(pathBin);
    return { binPath: pathBin, tag: version, version, source: 'path', cacheDir };
  }

  throw new Error(
    `Unable to locate ${assetSpec.binaryName}. Run "imgopt cli update" or enable cli.autoDownload.`,
  );
}

export async function getCliStatus(
  cliConfig?: Partial<CliConfig>,
  checkRemote = true,
): Promise<CliStatusReport> {
  const repo = cliConfig?.repo ?? DEFAULT_CLI_REPO;
  const configuredVersion = cliConfig?.version ?? 'latest';
  const cacheDir = resolveCacheDir(cliConfig);
  const cachedVersions = await listCachedVersions(cacheDir);
  const assetSpec = resolveReleaseAsset();

  let resolvedBinPath: string | null = null;
  let installedTag: string | null = null;
  let installedVersion: string | null = null;
  let source: CliStatusReport['source'] = 'missing';

  if (process.env.IMGOPT_BIN && (await isFile(process.env.IMGOPT_BIN))) {
    resolvedBinPath = path.resolve(process.env.IMGOPT_BIN);
    installedVersion = await probeBinaryVersion(resolvedBinPath);
    installedTag = installedVersion;
    source = 'env';
  } else if (cliConfig?.binPath && (await isFile(cliConfig.binPath))) {
    resolvedBinPath = path.resolve(expandHome(cliConfig.binPath));
    installedVersion = await probeBinaryVersion(resolvedBinPath);
    installedTag = installedVersion;
    source = 'config';
  } else if (cachedVersions.length > 0) {
    const picked =
      configuredVersion !== 'latest' &&
      cachedVersions.includes(
        configuredVersion.startsWith('v')
          ? configuredVersion
          : `v${configuredVersion}`,
      )
        ? configuredVersion.startsWith('v')
          ? configuredVersion
          : `v${configuredVersion}`
        : cachedVersions[cachedVersions.length - 1];
    resolvedBinPath = path.join(cacheDir, picked, assetSpec.binaryName);
    installedVersion = await probeBinaryVersion(resolvedBinPath);
    installedTag = picked;
    source = 'cache';
  } else {
    const pathBin = await findBinaryOnPath(assetSpec.binaryName);
    if (pathBin) {
      resolvedBinPath = pathBin;
      installedVersion = await probeBinaryVersion(pathBin);
      installedTag = installedVersion;
      source = 'path';
    }
  }

  let latestRemoteVersion: string | null = null;
  if (checkRemote) {
    try {
      latestRemoteVersion = await fetchLatestReleaseTag(repo);
    } catch {
      latestRemoteVersion = null;
    }
  }

  const comparedInstalled = installedTag ?? installedVersion;
  const updateAvailable = Boolean(
    latestRemoteVersion &&
      comparedInstalled &&
      latestRemoteVersion !== comparedInstalled,
  );

  return {
    repo,
    configuredVersion,
    resolvedBinPath,
    installedTag,
    installedVersion,
    source,
    latestRemoteVersion,
    updateAvailable,
    cacheDir,
    cachedVersions,
  };
}
