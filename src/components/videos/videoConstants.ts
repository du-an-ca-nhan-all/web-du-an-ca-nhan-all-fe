import { normalizeBaseUrl } from '../../api/serverConfig';
import type { ApiServerConfig } from '../../types/api';

export const VIDEO_URL_TYPES = [
  {
    value: 'HUB_SERVER_M3U8_CUSTOM_DOMAIN',
    label: 'HLS Custom Domain (.m3u8)',
    shortLabel: 'HLS Custom',
    badgeClass:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-900/60',
  },
  {
    value: 'GOOGLE',
    label: 'Google Blogger',
    shortLabel: 'Google',
    badgeClass:
      'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-900/60',
  },
  {
    value: 'HUB_SERVER',
    label: 'Hub Server (Legacy)',
    shortLabel: 'Hub Server',
    badgeClass:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/60',
  },
] as const;

export const DEFAULT_VIDEO_URL_TYPE = 'HUB_SERVER_M3U8_CUSTOM_DOMAIN';

export function getVideoTypeBadgeClass(type?: string | null): string {
  const found = VIDEO_URL_TYPES.find((item) => item.value === type);
  if (found) return found.badgeClass;
  return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
}

export function extractCategoryCount(payload: Record<string, number> | undefined | null): number {
  if (!payload || typeof payload !== 'object') return 0;
  if (typeof payload.status === 'number') return payload.status;
  if (typeof payload.count === 'number') return payload.count;
  const firstNumeric = Object.values(payload).find((v) => typeof v === 'number');
  return typeof firstNumeric === 'number' ? firstNumeric : 0;
}

export interface Viet69DownloadUrlOptions {
  video?: string;
  googleVideoUrl?: string;
  itag?: number;
  filename?: string;
  threads?: number;
}

export function buildViet69DownloadUrl(
  serverConfig: ApiServerConfig,
  options: Viet69DownloadUrlOptions,
  forceDirect = false
): string {
  const params = new URLSearchParams();
  if (options.video?.trim()) params.set('video', options.video.trim());
  if (options.googleVideoUrl?.trim()) params.set('googleVideoUrl', options.googleVideoUrl.trim());
  if (options.itag !== undefined && Number.isFinite(options.itag)) {
    params.set('itag', String(options.itag));
  }
  if (options.filename?.trim()) params.set('filename', options.filename.trim());
  if (options.threads !== undefined && Number.isFinite(options.threads) && options.threads >= 1) {
    params.set('threads', String(Math.floor(options.threads)));
  }

  const normalizedBase = normalizeBaseUrl(serverConfig.baseUrl);
  if (serverConfig.useProxy && !forceDirect) {
    params.set('__target', normalizedBase);
    return `/api/proxy/v1/viet69/download?${params.toString()}`;
  }

  return `${normalizedBase}/v1/viet69/download?${params.toString()}`;
}

export function formatMsDuration(ms?: number | null): string {
  if (ms === undefined || ms === null || !Number.isFinite(ms)) return '—';
  if (ms < 1000) return `${ms} ms`;
  const sec = ms / 1000;
  if (sec < 60) return `${sec.toFixed(1)}s`;
  const mins = Math.floor(sec / 60);
  const remSec = Math.round(sec % 60);
  return `${mins}m ${remSec}s`;
}
