import express from 'express';
import type { Express, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { render } from '../src/entry-server';
import { readSsrStateFromCookies } from '../src/utils/ssrState';
import { registerApiRoutes } from './apiRoutes';
import { injectSsrTemplate } from './ssrHtml';
import { getSsrTemplateHtml } from './ssrTemplate';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveClientDir(): string | null {
  const candidates = [
    path.resolve(process.cwd(), 'dist/client'),
    path.resolve(__dirname, 'client'),
    path.resolve(__dirname, '../client'),
    path.resolve(__dirname, '../dist/client'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function resolveRequestUrl(req: Request): string {
  const raw = req.originalUrl || req.url || '/';
  if (raw === '/api' || raw.startsWith('/api?')) {
    const forwardedUri = req.headers['x-forwarded-uri'];
    if (typeof forwardedUri === 'string' && forwardedUri.startsWith('/')) {
      return forwardedUri;
    }
    return '/';
  }
  return raw;
}

export function createProdApp(): Express {
  const app = express();
  registerApiRoutes(app);

  const clientDir = resolveClientDir();
  if (clientDir) {
    app.use(
      express.static(clientDir, {
        index: false,
        maxAge: '1y',
        immutable: true,
      })
    );
  }

  app.get('*', (req: Request, res: Response) => {
    try {
      const template = getSsrTemplateHtml();
      const requestUrl = resolveRequestUrl(req);
      const state = readSsrStateFromCookies(requestUrl, req.headers.cookie);
      const rendered = render(state);
      const html = injectSsrTemplate(template, rendered);

      res
        .status(200)
        .set('Content-Type', 'text/html; charset=utf-8')
        .set('Cache-Control', 'private, no-store')
        .send(html);
    } catch (err) {
      console.error('[SSR] Failed to render route:', req.originalUrl, err);
      res
        .status(500)
        .set('Content-Type', 'text/plain; charset=utf-8')
        .send('Internal Server Error while rendering page.');
    }
  });

  return app;
}
