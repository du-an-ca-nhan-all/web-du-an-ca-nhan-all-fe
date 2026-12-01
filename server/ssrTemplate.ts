import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

declare const __SAC_SSR_TEMPLATE_HTML__: string | undefined;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let cachedTemplate: string | null = null;

export function getSsrTemplateHtml(): string {
  if (typeof __SAC_SSR_TEMPLATE_HTML__ === 'string' && __SAC_SSR_TEMPLATE_HTML__.length > 0) {
    return __SAC_SSR_TEMPLATE_HTML__;
  }
  if (cachedTemplate) return cachedTemplate;

  const candidates = [
    path.resolve(process.cwd(), 'dist/server/index.html'),
    path.resolve(__dirname, 'server/index.html'),
    path.resolve(__dirname, '../dist/server/index.html'),
    path.resolve(process.cwd(), 'index.html'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      cachedTemplate = fs.readFileSync(candidate, 'utf-8');
      return cachedTemplate;
    }
  }

  throw new Error('Could not locate built SSR HTML template (dist/server/index.html).');
}
