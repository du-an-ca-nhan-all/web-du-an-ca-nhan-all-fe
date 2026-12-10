import express from 'express';
import type { Express, Request, Response } from 'express';
import { Readable } from 'node:stream';
import type { ReadableStream as NodeWebReadableStream } from 'node:stream/web';

const DEFAULT_UPSTREAM = 'https://be.quickgg.top';
const DEFAULT_TIMEOUT_MS = 30_000;
const LONG_RUNNING_TIMEOUT_MS = 300_000;

function isStreamingProxyPath(pathname: string): boolean {
  return pathname.startsWith('/v1/viet69/download') || pathname.startsWith('/v1/files/');
}

function resolveTimeoutMs(pathname: string): number {
  if (
    pathname.startsWith('/v1/api/viet69/import') ||
    pathname.startsWith('/v1/viet69/download') ||
    pathname.startsWith('/v1/github/backup/postgres')
  ) {
    return LONG_RUNNING_TIMEOUT_MS;
  }
  return DEFAULT_TIMEOUT_MS;
}

function stripProxyControlParams(rawUrl: string): {
  cleanPath: string;
  targetOverride?: string;
} {
  const qIndex = rawUrl.indexOf('?');
  if (qIndex < 0) {
    return { cleanPath: rawUrl };
  }
  const pathname = rawUrl.slice(0, qIndex);
  const params = new URLSearchParams(rawUrl.slice(qIndex + 1));
  const targetOverride = params.get('__target')?.trim() || undefined;
  params.delete('__target');
  const qs = params.toString();
  return {
    cleanPath: qs ? `${pathname}?${qs}` : pathname,
    targetOverride,
  };
}

function resolveTargetBaseUrl(rawHeader: string | undefined): { url: string | null; error?: string } {
  const candidate = (rawHeader || DEFAULT_UPSTREAM).trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { url: null, error: 'URL máy chủ API chỉ hỗ trợ giao thức HTTP hoặc HTTPS.' };
    }
    if (parsed.hostname === '169.254.169.254' || parsed.hostname === 'metadata.google.internal') {
      return { url: null, error: 'Địa chỉ máy chủ không được phép truy cập.' };
    }
    return { url: parsed.origin + parsed.pathname.replace(/\/+$/, '') };
  } catch {
    return { url: null, error: 'Địa chỉ URL máy chủ API không hợp lệ.' };
  }
}

export function registerApiRoutes(app: Express): void {
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', mode: 'ssr', defaultUpstream: DEFAULT_UPSTREAM });
  });

  // Transparent reverse proxy preserving raw JSON and multipart/form-data payloads across all HTTP methods
  app.use(
    '/api/proxy',
    express.raw({ type: '*/*', limit: '50mb' }),
    async (req: Request, res: Response) => {
      const { cleanPath, targetOverride } = stripProxyControlParams(req.url);
      const rawHeader =
        typeof req.headers['x-target-base-url'] === 'string'
          ? req.headers['x-target-base-url']
          : targetOverride;

      const { url: baseUrl, error } = resolveTargetBaseUrl(rawHeader);
      if (!baseUrl) {
        res.status(400).json({ message: error || 'Invalid target API server URL.' });
        return;
      }

      const method = req.method.toUpperCase();
      const pathname = cleanPath.split('?')[0] || cleanPath;
      const streaming = isStreamingProxyPath(pathname);

      let upstreamPath = cleanPath;
      if (method === 'GET' && !streaming && !/[?&]_t=/.test(upstreamPath)) {
        upstreamPath += `${upstreamPath.includes('?') ? '&' : '?'}_t=${Date.now()}`;
      }
      const upstreamUrl = `${baseUrl}${upstreamPath}`;
      const forwardHeaders: Record<string, string> = {
        Accept:
          typeof req.headers.accept === 'string'
            ? req.headers.accept
            : 'application/json, text/plain, */*',
      };

      if (typeof req.headers.authorization === 'string') {
        forwardHeaders.Authorization = req.headers.authorization;
      }
      if (typeof req.headers.range === 'string') {
        forwardHeaders.Range = req.headers.range;
      }

      const hasBody = !['GET', 'HEAD'].includes(method);
      const rawBody =
        hasBody && Buffer.isBuffer(req.body) && req.body.length > 0 ? req.body : undefined;

      if (rawBody && typeof req.headers['content-type'] === 'string') {
        forwardHeaders['Content-Type'] = req.headers['content-type'];
      }

      const controller = new AbortController();
      const timeoutMs = resolveTimeoutMs(pathname);
      const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const upstreamResponse = await fetch(upstreamUrl, {
          method,
          headers: forwardHeaders,
          body: rawBody ? new Uint8Array(rawBody) : undefined,
          cache: 'no-store',
          signal: controller.signal,
        });

        const passthroughHeaders = [
          'content-type',
          'content-disposition',
          'content-length',
          'content-range',
          'accept-ranges',
        ];
        for (const headerName of passthroughHeaders) {
          const val = upstreamResponse.headers.get(headerName);
          if (val) {
            res.setHeader(headerName, val);
          }
        }

        if (method === 'GET') {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
        }

        res.status(upstreamResponse.status);

        if (method === 'HEAD') {
          res.end();
          return;
        }

        if (streaming && upstreamResponse.body) {
          clearTimeout(timeoutId);
          const nodeStream = Readable.fromWeb(
            upstreamResponse.body as unknown as NodeWebReadableStream<Uint8Array>
          );
          req.on('close', () => {
            nodeStream.destroy();
          });
          nodeStream.on('error', () => {
            if (!res.writableEnded) res.end();
          });
          nodeStream.pipe(res);
          return;
        }

        const responseBuffer = Buffer.from(await upstreamResponse.arrayBuffer());
        res.send(responseBuffer);
      } catch (err: unknown) {
        const isAbort = err instanceof Error && err.name === 'AbortError';
        const detail = err instanceof Error ? err.message : 'Unknown network error';
        if (!res.headersSent) {
          res.status(isAbort ? 504 : 502).json({
            message: isAbort
              ? `Hết thời gian chờ phản hồi từ máy chủ API (${baseUrl}).`
              : `Không thể kết nối tới máy chủ API (${baseUrl}). Vui lòng kiểm tra URL hoặc trạng thái backend.`,
            detail,
          });
        } else if (!res.writableEnded) {
          res.end();
        }
      } finally {
        clearTimeout(timeoutId);
      }
    }
  );

  app.use(express.json({ limit: '2mb' }));

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ message: 'API endpoint not found.' });
  });
}
