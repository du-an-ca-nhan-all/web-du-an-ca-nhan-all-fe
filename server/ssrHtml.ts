import type { SsrRenderResult } from '../src/entry-server';
import { serializeSsrStateForHtml } from '../src/utils/ssrState';

function escapeHtmlText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function injectSsrTemplate(template: string, rendered: SsrRenderResult): string {
  const htmlTag = rendered.isDark ? '<html lang="vi" class="dark">' : '<html lang="vi">';
  const stateScript = `<script>window.__SAC_SSR_STATE__=${serializeSsrStateForHtml(rendered.state)};</script>`;

  return template
    .replace('<html lang="vi">', () => htmlTag)
    .replace('<!--app-title-->', () => escapeHtmlText(rendered.title))
    .replace('<!--app-state-->', () => stateScript)
    .replace('<!--app-html-->', () => rendered.html);
}
