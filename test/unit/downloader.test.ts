import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import * as tar from 'tar';
import { afterEach, describe, expect, it } from 'vitest';
import { downloadCliRelease } from '../../src/cli-manager/downloader.js';
import { resolveReleaseAsset } from '../../src/cli-manager/platform.js';

const tempDirs: string[] = [];
const servers: http.Server[] = [];

async function makeTempDir(): Promise<string> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'imgopt-node-dl-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  while (servers.length > 0) {
    const s = servers.pop();
    if (s) {
      await new Promise<void>((resolve) => s.close(() => resolve()));
    }
  }
  while (tempDirs.length > 0) {
    const d = tempDirs.pop();
    if (d) await fs.rm(d, { recursive: true, force: true });
  }
});

describe('CLI release downloader and SHA-256 verification', () => {
  it('downloads, verifies SHA-256, extracts, and caches binary from release mirror', async () => {
    if (process.platform === 'win32') {
      return;
    }

    const work = await makeTempDir();
    const spec = resolveReleaseAsset();
    const stagingDir = path.join(work, 'staging');
    await fs.mkdir(stagingDir, { recursive: true });

    const fakeBin = path.join(stagingDir, spec.binaryName);
    await fs.writeFile(fakeBin, '#!/bin/sh\necho "imgopt 0.9.9"\n', {
      mode: 0o755,
    });

    const archivePath = path.join(work, spec.assetName);
    await tar.c(
      { gzip: true, file: archivePath, cwd: stagingDir },
      [spec.binaryName],
    );
    const archiveBytes = await fs.readFile(archivePath);
    const sha256 = crypto.createHash('sha256').update(archiveBytes).digest('hex');

    let badChecksum = false;
    const server = http.createServer((req, res) => {
      if (req.url === `/v0.9.9/${spec.assetName}`) {
        res.writeHead(200, { 'Content-Type': 'application/gzip' });
        res.end(archiveBytes);
        return;
      }
      if (req.url === `/v0.9.9/${spec.checksumAssetName}`) {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        const hashToSend = badChecksum ? '0'.repeat(64) : sha256;
        res.end(`${hashToSend}  ${spec.assetName}\n`);
        return;
      }
      res.writeHead(404);
      res.end('Not found');
    });
    servers.push(server);

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    if (!addr || typeof addr === 'string') {
      throw new Error('Unexpected server address');
    }
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    const cacheDir = path.join(work, 'cache');

    // Tampered checksum should fail loudly
    badChecksum = true;
    await expect(
      downloadCliRelease({
        version: 'v0.9.9',
        cacheDir,
        downloadBaseUrl: baseUrl,
      }),
    ).rejects.toThrow(/SHA-256 verification failed/);

    // Valid checksum downloads, extracts, executes, and caches
    badChecksum = false;
    const downloaded = await downloadCliRelease({
      version: 'v0.9.9',
      cacheDir,
      downloadBaseUrl: baseUrl,
    });
    expect(downloaded.source).toBe('downloaded');
    expect(downloaded.version).toBe('v0.9.9');

    // Second call uses local cache
    const cached = await downloadCliRelease({
      version: 'v0.9.9',
      cacheDir,
      downloadBaseUrl: baseUrl,
    });
    expect(cached.source).toBe('cache');
    expect(cached.binPath).toBe(downloaded.binPath);
  });
});
