import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';

const rootDir = path.resolve(import.meta.dirname, '..');
const distDir = path.join(rootDir, 'dist');
const clientDir = path.join(distDir, 'client');
const serverDir = path.join(distDir, 'server');

async function runBuild() {
  fs.rmSync(distDir, { recursive: true, force: true });

  console.log('[build] 1/3 Building client hydration bundle -> dist/client');
  await build({
    root: rootDir,
    build: {
      outDir: clientDir,
      emptyOutDir: true,
    },
  });

  // Move index.html from dist/client to dist/server so Vercel CDN only serves static
  // assets from dist/client and routes "/" + all app pages through SSR (api/index.mjs).
  fs.mkdirSync(serverDir, { recursive: true });
  const clientHtml = path.join(clientDir, 'index.html');
  const serverHtml = path.join(serverDir, 'index.html');
  if (!fs.existsSync(clientHtml)) {
    throw new Error(`Expected built HTML template at ${clientHtml}`);
  }
  fs.renameSync(clientHtml, serverHtml);
  const templateHtml = fs.readFileSync(serverHtml, 'utf-8');

  console.log('[build] 2/3 Building self-contained Vercel SSR Express app -> dist/server/vercel-app.mjs');
  await build({
    root: rootDir,
    define: {
      __SAC_SSR_TEMPLATE_HTML__: JSON.stringify(templateHtml),
    },
    build: {
      ssr: path.join(rootDir, 'server/vercelEntry.ts'),
      outDir: serverDir,
      emptyOutDir: false,
    },
  });

  const builtVercelEntry = path.join(serverDir, 'vercelEntry.js');
  const targetVercelApp = path.join(serverDir, 'vercel-app.mjs');
  if (!fs.existsSync(builtVercelEntry)) {
    throw new Error(`Expected built Vercel entry at ${builtVercelEntry}`);
  }
  fs.renameSync(builtVercelEntry, targetVercelApp);

  console.log('[build] 3/3 Building standalone production Node SSR server -> dist/server.js');
  await build({
    root: rootDir,
    define: {
      __SAC_SSR_TEMPLATE_HTML__: JSON.stringify(templateHtml),
    },
    build: {
      ssr: path.join(rootDir, 'server/prodEntry.ts'),
      outDir: distDir,
      emptyOutDir: false,
    },
  });

  const builtProdEntry = path.join(distDir, 'prodEntry.js');
  const targetServerJs = path.join(distDir, 'server.js');
  if (fs.existsSync(builtProdEntry)) {
    fs.renameSync(builtProdEntry, targetServerJs);
  }

  console.log('[build] SSR build complete: dist/client, dist/server/vercel-app.mjs, dist/server.js');
}

runBuild().catch((err) => {
  console.error('[build] Failed:', err);
  process.exit(1);
});
