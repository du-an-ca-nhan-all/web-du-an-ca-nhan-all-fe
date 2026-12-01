import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { SsrRenderResult } from './src/entry-server';
import { readSsrStateFromCookies, type SsrBootstrapState } from './src/utils/ssrState';
import { registerApiRoutes } from './server/apiRoutes';
import { injectSsrTemplate } from './server/ssrHtml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const { createProdApp } = await import('./server/createProdApp');
    const prodApp = createProdApp();
    prodApp.listen(PORT, '0.0.0.0', () => {
      console.log(`Super Admin Console (SSR Production) listening on http://0.0.0.0:${PORT}`);
    });
    return;
  }

  const app = express();
  registerApiRoutes(app);

  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'custom',
  });
  app.use(vite.middlewares);

  app.get('*', async (req: Request, res: Response, next) => {
    const url = req.originalUrl;
    try {
      const rawTemplate = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
      const template = await vite.transformIndexHtml(url, rawTemplate);
      const entryModule = (await vite.ssrLoadModule('/src/entry-server.tsx')) as {
        render: (state: SsrBootstrapState) => SsrRenderResult;
      };

      const state = readSsrStateFromCookies(url, req.headers.cookie);
      const rendered = entryModule.render(state);
      const html = injectSsrTemplate(template, rendered);

      res
        .status(200)
        .set('Content-Type', 'text/html; charset=utf-8')
        .set('Cache-Control', 'private, no-store')
        .send(html);
    } catch (err) {
      if (err instanceof Error) {
        vite.ssrFixStacktrace(err);
      }
      next(err);
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Super Admin Console (SSR Dev) listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
