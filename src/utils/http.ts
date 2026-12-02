import http from 'node:http';
import https from 'node:https';
import tls from 'node:tls';

export interface HttpResponse {
  ok: boolean;
  status: number;
  headers: {
    get(name: string): string | null;
  };
  arrayBuffer(): Promise<ArrayBuffer>;
  json<T = unknown>(): Promise<T>;
}

export interface HttpRequestOptions {
  method?: string;
  headers?: Record<string, string>;
  redirect?: 'follow' | 'manual';
  maxRedirects?: number;
}

function isHttpProxyUrl(val?: string): string | undefined {
  if (!val) return undefined;
  return /^https?:\/\//i.test(val.trim()) ? val.trim() : undefined;
}

function isBypassedByNoProxy(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (lower === '127.0.0.1' || lower === 'localhost' || lower === '::1' || lower === '[::1]') {
    return true;
  }
  const noProxyRaw = process.env.NO_PROXY || process.env.no_proxy;
  if (!noProxyRaw) return false;
  const entries = noProxyRaw
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  for (const entry of entries) {
    if (entry === '*') return true;
    const clean = entry.replace(/^\./, '');
    if (lower === clean || lower.endsWith(`.${clean}`)) {
      return true;
    }
  }
  return false;
}

function resolveProxyUrl(targetUrl: URL): URL | null {
  if (isBypassedByNoProxy(targetUrl.hostname)) {
    return null;
  }
  const allProxy = isHttpProxyUrl(process.env.ALL_PROXY || process.env.all_proxy);
  const raw =
    targetUrl.protocol === 'https:'
      ? isHttpProxyUrl(process.env.HTTPS_PROXY || process.env.https_proxy) || allProxy
      : isHttpProxyUrl(process.env.HTTP_PROXY || process.env.http_proxy) || allProxy;
  if (!raw) return null;
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

function buildProxyAuthHeader(proxyUrl: URL): string | undefined {
  if (!proxyUrl.username && !proxyUrl.password) return undefined;
  const creds = `${decodeURIComponent(proxyUrl.username)}:${decodeURIComponent(proxyUrl.password)}`;
  return `Basic ${Buffer.from(creds).toString('base64')}`;
}

function makeResponse(
  status: number,
  rawHeaders: http.IncomingHttpHeaders,
  body: Buffer,
): HttpResponse {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get(name: string): string | null {
        const val = rawHeaders[name.toLowerCase()];
        if (val === undefined) return null;
        return Array.isArray(val) ? val.join(', ') : val;
      },
    },
    async arrayBuffer(): Promise<ArrayBuffer> {
      return body.buffer.slice(
        body.byteOffset,
        body.byteOffset + body.byteLength,
      ) as ArrayBuffer;
    },
    async json<T = unknown>(): Promise<T> {
      return JSON.parse(body.toString('utf8')) as T;
    },
  };
}

function singleRequest(
  targetUrl: URL,
  method: string,
  headers: Record<string, string>,
): Promise<HttpResponse> {
  return new Promise((resolve, reject) => {
    const proxyUrl = resolveProxyUrl(targetUrl);
    const isHttps = targetUrl.protocol === 'https:';
    const targetPort = Number(targetUrl.port) || (isHttps ? 443 : 80);

    const handleIncoming = (res: http.IncomingMessage) => {
      const chunks: Buffer[] = [];
      res.on('data', (chunk: Buffer) => chunks.push(chunk));
      res.on('error', reject);
      res.on('end', () => {
        resolve(
          makeResponse(
            res.statusCode ?? 0,
            res.headers,
            Buffer.concat(chunks),
          ),
        );
      });
    };

    if (!proxyUrl) {
      const transport = isHttps ? https : http;
      const req = transport.request(
        targetUrl,
        { method, headers },
        handleIncoming,
      );
      req.setTimeout(30_000, () => {
        req.destroy(new Error(`Request timed out: ${targetUrl.href}`));
      });
      req.on('error', reject);
      req.end();
      return;
    }

    const proxyPort =
      Number(proxyUrl.port) || (proxyUrl.protocol === 'https:' ? 443 : 80);
    const proxyAuth = buildProxyAuthHeader(proxyUrl);

    if (!isHttps) {
      const proxyHeaders: Record<string, string> = {
        ...headers,
        Host: targetUrl.host,
      };
      if (proxyAuth) {
        proxyHeaders['Proxy-Authorization'] = proxyAuth;
      }
      const proxyTransport = proxyUrl.protocol === 'https:' ? https : http;
      const req = proxyTransport.request(
        {
          hostname: proxyUrl.hostname,
          port: proxyPort,
          method,
          path: targetUrl.href,
          headers: proxyHeaders,
        },
        handleIncoming,
      );
      req.setTimeout(30_000, () => {
        req.destroy(new Error(`Proxy request timed out: ${targetUrl.href}`));
      });
      req.on('error', reject);
      req.end();
      return;
    }

    const connectHeaders: Record<string, string> = {
      Host: `${targetUrl.hostname}:${targetPort}`,
    };
    if (proxyAuth) {
      connectHeaders['Proxy-Authorization'] = proxyAuth;
    }
    const proxyTransport = proxyUrl.protocol === 'https:' ? https : http;
    const connectReq = proxyTransport.request({
      hostname: proxyUrl.hostname,
      port: proxyPort,
      method: 'CONNECT',
      path: `${targetUrl.hostname}:${targetPort}`,
      headers: connectHeaders,
    });

    connectReq.setTimeout(30_000, () => {
      connectReq.destroy(
        new Error(`Proxy CONNECT timed out for ${targetUrl.host}`),
      );
    });
    connectReq.on('error', reject);

    connectReq.on('connect', (connectRes, socket, head) => {
      if (connectRes.statusCode !== 200) {
        socket.destroy();
        reject(
          new Error(
            `Proxy CONNECT failed with HTTP ${connectRes.statusCode ?? 0} for ${targetUrl.host}`,
          ),
        );
        return;
      }

      if (head && head.length > 0) {
        socket.unshift(head);
      }

      const agent = new https.Agent({ keepAlive: false });
      agent.createConnection = () =>
        tls.connect({
          socket,
          servername: targetUrl.hostname,
        });

      const req = https.request(
        {
          hostname: targetUrl.hostname,
          port: targetPort,
          path: `${targetUrl.pathname}${targetUrl.search}`,
          method,
          headers,
          agent,
        },
        handleIncoming,
      );
      req.setTimeout(30_000, () => {
        req.destroy(new Error(`Request timed out: ${targetUrl.href}`));
      });
      req.on('error', reject);
      req.end();
    });

    connectReq.end();
  });
}

export async function proxyFetch(
  url: string,
  init: HttpRequestOptions = {},
): Promise<HttpResponse> {
  const method = (init.method ?? 'GET').toUpperCase();
  const redirectMode = init.redirect ?? 'follow';
  const maxRedirects = init.maxRedirects ?? 10;

  let currentUrl = new URL(url);
  let currentHeaders = { ...(init.headers ?? {}) };

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const res = await singleRequest(currentUrl, method, currentHeaders);
    const isRedirect =
      res.status === 301 ||
      res.status === 302 ||
      res.status === 303 ||
      res.status === 307 ||
      res.status === 308;

    if (!isRedirect || redirectMode === 'manual') {
      return res;
    }

    const location = res.headers.get('location');
    if (!location) {
      return res;
    }

    const nextUrl = new URL(location, currentUrl);
    if (nextUrl.origin !== currentUrl.origin) {
      delete currentHeaders.Authorization;
      delete currentHeaders.authorization;
    }
    currentUrl = nextUrl;
  }

  throw new Error(`Exceeded maximum redirects (${maxRedirects}) for ${url}`);
}
