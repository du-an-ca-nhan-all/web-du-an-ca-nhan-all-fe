import type { ApiServerConfig, ServerPreset } from '../types/api';

export const SERVER_PRESETS: Record<
  Exclude<ServerPreset, 'custom'>,
  { label: string; url: string; description: string }
> = {
  staging: {
    label: 'Staging',
    url: 'https://be.quickgg.top',
    description: 'Máy chủ Staging mặc định',
  },
  local: {
    label: 'Local',
    url: 'http://localhost:8080',
    description: 'Máy chủ phát triển cục bộ trên máy cá nhân',
  },
};

export function normalizeBaseUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, '');
}

export function getDefaultServerConfig(): ApiServerConfig {
  return {
    preset: 'staging',
    baseUrl: SERVER_PRESETS.staging.url,
  };
}
