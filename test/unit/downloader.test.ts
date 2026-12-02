import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import * as tar from 'tar';
import { afterEach, describe, expect, it } from 'vitest';
import { downloadCliRelease, ensureCli } from '../../src/cli-manager/downloader.js';
import { resolveReleaseAsset } from '../../src/cli-manager/platform.js';
import { proxyFetch } from '../../src/utils/http.js';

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

  it('routes non-loopback HTTP requests through HTTP_PROXY when configured', async () => {
    let proxiedUrl: string | undefined;
    const proxyServer = http.createServer((req, res) => {
      proxiedUrl = req.url;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ viaProxy: true }));
    });
    servers.push(proxyServer);

    await new Promise<void>((resolve) =>
      proxyServer.listen(0, '127.0.0.1', resolve),
    );
    const addr = proxyServer.address();
    if (!addr || typeof addr === 'string') {
      throw new Error('Unexpected proxy server address');
    }

    const prevHttpProxy = process.env.HTTP_PROXY;
    const prevLowerHttpProxy = process.env.http_proxy;
    const prevNoProxy = process.env.NO_PROXY;
    const prevLowerNoProxy = process.env.no_proxy;

    try {
      process.env.HTTP_PROXY = `http://127.0.0.1:${addr.port}`;
      delete process.env.http_proxy;
      delete process.env.NO_PROXY;
      delete process.env.no_proxy;

      const res = await proxyFetch('http://example.invalid/release.json');
      expect(res.ok).toBe(true);
      expect(await res.json()).toEqual({ viaProxy: true });
      expect(proxiedUrl).toBe('http://example.invalid/release.json');
    } finally {
      if (prevHttpProxy !== undefined) process.env.HTTP_PROXY = prevHttpProxy;
      else delete process.env.HTTP_PROXY;
      if (prevLowerHttpProxy !== undefined)
        process.env.http_proxy = prevLowerHttpProxy;
      else delete process.env.http_proxy;
      if (prevNoProxy !== undefined) process.env.NO_PROXY = prevNoProxy;
      else delete process.env.NO_PROXY;
      if (prevLowerNoProxy !== undefined) process.env.no_proxy = prevLowerNoProxy;
      else delete process.env.no_proxy;
    }
  });

  it('sends CONNECT tunnel request through HTTPS_PROXY for https targets', async () => {
    let connectAuthority: string | undefined;
    const proxyServer = http.createServer();
    proxyServer.on('connect', (req, clientSocket) => {
      connectAuthority = req.url;
      clientSocket.write('HTTP/1.1 502 Bad Gateway\r\n\r\n');
      clientSocket.destroy();
    });
    servers.push(proxyServer);

    await new Promise<void>((resolve) =>
      proxyServer.listen(0, '127.0.0.1', resolve),
    );
    const addr = proxyServer.address();
    if (!addr || typeof addr === 'string') {
      throw new Error('Unexpected proxy server address');
    }

    const prevHttpsProxy = process.env.HTTPS_PROXY;
    const prevLowerHttpsProxy = process.env.https_proxy;
    const prevNoProxy = process.env.NO_PROXY;
    const prevLowerNoProxy = process.env.no_proxy;

    try {
      process.env.HTTPS_PROXY = `http://127.0.0.1:${addr.port}`;
      delete process.env.https_proxy;
      delete process.env.NO_PROXY;
      delete process.env.no_proxy;

      await expect(
        proxyFetch('https://example.invalid:8443/asset.tar.gz'),
      ).rejects.toThrow(/Proxy CONNECT failed with HTTP 502/);
      expect(connectAuthority).toBe('example.invalid:8443');
    } finally {
      if (prevHttpsProxy !== undefined)
        process.env.HTTPS_PROXY = prevHttpsProxy;
      else delete process.env.HTTPS_PROXY;
      if (prevLowerHttpsProxy !== undefined)
        process.env.https_proxy = prevLowerHttpsProxy;
      else delete process.env.https_proxy;
      if (prevNoProxy !== undefined) process.env.NO_PROXY = prevNoProxy;
      else delete process.env.NO_PROXY;
      if (prevLowerNoProxy !== undefined) process.env.no_proxy = prevLowerNoProxy;
      else delete process.env.no_proxy;
    }
  });

  it('skips Node.js wrapper scripts on PATH when autoDownload is false', async () => {
    if (process.platform === 'win32') {
      return;
    }
    const work = await makeTempDir();
    const binDir = path.join(work, 'bin');
    const cacheDir = path.join(work, 'empty-cache');
    await fs.mkdir(binDir, { recursive: true });

    const wrapperPath = path.join(binDir, 'imgopt');
    await fs.writeFile(
      wrapperPath,
      '#!/usr/bin/env node\nconsole.log("self-wrapper");\n',
      { mode: 0o755 },
    );

    const prevPath = process.env.PATH;
    const prevBin = process.env.IMGOPT_BIN;
    try {
      delete process.env.IMGOPT_BIN;
      process.env.PATH = binDir;

      await expect(
        ensureCli({
          cliConfig: { autoDownload: false, cacheDir },
        }),
      ).rejects.toThrow(/Unable to locate imgopt/);
    } finally {
      if (prevPath !== undefined) process.env.PATH = prevPath;
      if (prevBin !== undefined) process.env.IMGOPT_BIN = prevBin;
    }
  });
});
