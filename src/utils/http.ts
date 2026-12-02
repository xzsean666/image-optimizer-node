import { EnvHttpProxyAgent, fetch as undiciFetch, type RequestInit as UndiciRequestInit } from 'undici';

let cachedAgent: EnvHttpProxyAgent | null = null;

function hasProxyEnv(): boolean {
  return Boolean(
    process.env.HTTPS_PROXY ||
      process.env.https_proxy ||
      process.env.HTTP_PROXY ||
      process.env.http_proxy ||
      process.env.ALL_PROXY ||
      process.env.all_proxy,
  );
}

function isLoopbackUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === 'localhost' ||
      parsed.hostname === '::1' ||
      parsed.hostname === '[::1]'
    );
  } catch {
    return false;
  }
}

function isHttpProxyUrl(val?: string): string | undefined {
  if (!val) return undefined;
  return /^https?:\/\//i.test(val) ? val : undefined;
}

function getProxyAgent(): EnvHttpProxyAgent {
  if (!cachedAgent) {
    const allProxy = isHttpProxyUrl(process.env.ALL_PROXY || process.env.all_proxy);
    cachedAgent = new EnvHttpProxyAgent({
      httpProxy:
        isHttpProxyUrl(process.env.HTTP_PROXY || process.env.http_proxy) ||
        allProxy,
      httpsProxy:
        isHttpProxyUrl(process.env.HTTPS_PROXY || process.env.https_proxy) ||
        allProxy,
      noProxy:
        process.env.NO_PROXY || process.env.no_proxy || 'localhost,127.0.0.1,::1',
    });
  }
  return cachedAgent;
}

export async function proxyFetch(
  url: string,
  init: UndiciRequestInit = {},
): Promise<Awaited<ReturnType<typeof undiciFetch>>> {
  if (hasProxyEnv() && !isLoopbackUrl(url)) {
    return undiciFetch(url, {
      ...init,
      dispatcher: getProxyAgent(),
    });
  }
  return undiciFetch(url, init);
}
