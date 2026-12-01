import express from 'express';
import type { Express, Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import type { SsrRenderResult } from '../src/entry-server';
import { readSsrStateFromCookies, type SsrBootstrapState } from '../src/utils/ssrState';
import { registerApiRoutes } from './apiRoutes';
import { injectSsrTemplate } from './ssrHtml';

type RenderFn = (state: SsrBootstrapState) => SsrRenderResult;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface ResolvedDistPaths {
  clientDir: string;
  templatePath: string;
  ssrEntryPath: string;
}

function resolveDistPaths(): ResolvedDistPaths {
  const candidates = [
    path.resolve(process.cwd(), 'dist'),
    __dirname,
    path.resolve(__dirname, '..'),
    path.resolve(__dirname, '../dist'),
  ];

  for (const distRoot of candidates) {
    const templatePath = path.join(distRoot, 'server', 'index.html');
    const ssrEntryPath = path.join(distRoot, 'server', 'entry-server.js');
    if (fs.existsSync(templatePath) && fs.existsSync(ssrEntryPath)) {
      return {
        clientDir: path.join(distRoot, 'client'),
        templatePath,
        ssrEntryPath,
      };
    }
  }

  const fallbackRoot = path.resolve(process.cwd(), 'dist');
  return {
    clientDir: path.join(fallbackRoot, 'client'),
    templatePath: path.join(fallbackRoot, 'server', 'index.html'),
    ssrEntryPath: path.join(fallbackRoot, 'server', 'entry-server.js'),
  };
}

export function createProdApp(): Express {
  const app = express();
  registerApiRoutes(app);

  const distPaths = resolveDistPaths();

  if (fs.existsSync(distPaths.clientDir)) {
    app.use(
      express.static(distPaths.clientDir, {
        index: false,
        maxAge: '1y',
        immutable: true,
      })
    );
  }

  let cachedTemplate: string | null = null;
  let cachedRenderPromise: Promise<RenderFn> | null = null;

  const getTemplate = (): string => {
    if (!cachedTemplate) {
      cachedTemplate = fs.readFileSync(distPaths.templatePath, 'utf-8');
    }
    return cachedTemplate;
  };

  const getRender = (): Promise<RenderFn> => {
    if (!cachedRenderPromise) {
      const moduleUrl = pathToFileURL(distPaths.ssrEntryPath).href;
      cachedRenderPromise = import(/* @vite-ignore */ moduleUrl).then((mod) => {
        if (typeof mod.render !== 'function') {
          throw new Error('SSR entry module does not export a render() function.');
        }
        return mod.render as RenderFn;
      });
    }
    return cachedRenderPromise;
  };

  app.get('*', async (req: Request, res: Response) => {
    try {
      const [template, render] = [getTemplate(), await getRender()];
      const state = readSsrStateFromCookies(req.originalUrl, req.headers.cookie);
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
