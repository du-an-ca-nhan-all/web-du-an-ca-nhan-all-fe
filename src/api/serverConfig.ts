import type { ApiServerConfig, ServerPreset } from '../types/api';

export const SERVER_PRESETS: Record<
  Exclude<ServerPreset, 'custom'>,
  { label: string; url: string; description: string }
> = {
  staging: {
    label: 'Staging',
    url: 'https://be.quickgg.top',
    description: 'Máy chủ Staging mặc định (qua proxy tránh CORS)',
  },
  local: {
    label: 'Local',
    url: 'http://localhost:8080',
    description: 'Máy chủ phát triển cục bộ trên máy cá nhân',
  },
};

export function isLocalhostUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      parsed.hostname === '::1' ||
      parsed.hostname === '0.0.0.0'
    );
  } catch {
    return false;
  }
}

export function normalizeBaseUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, '');
}

export function getDefaultServerConfig(): ApiServerConfig {
  return {
    preset: 'staging',
    baseUrl: SERVER_PRESETS.staging.url,
    useProxy: true,
  };
}
