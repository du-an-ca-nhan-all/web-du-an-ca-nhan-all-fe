import { getDefaultServerConfig, normalizeBaseUrl } from '../services/accountApi';
import type { ApiServerConfig, AuthSession } from '../types/api';

export type ThemeMode = 'light' | 'dark';

export const THEME_COOKIE_KEY = 'sac_theme';
export const SERVER_CONFIG_COOKIE_KEY = 'sac_server_config';
export const SESSION_COOKIE_KEY = 'sac_super_admin_session';

const MAX_COOKIE_VALUE_LENGTH = 3800;

export interface SsrBootstrapState {
  url: string;
  theme: ThemeMode;
  hasExplicitTheme: boolean;
  serverConfig: ApiServerConfig;
  session: AuthSession | null;
}

declare global {
  interface Window {
    __SAC_SSR_STATE__?: SsrBootstrapState;
  }
}

export function parseCookieHeader(cookieHeader?: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;

  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const rawVal = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(rawVal);
    } catch {
      result[key] = rawVal;
    }
  }
  return result;
}

export function parseStoredServerConfig(raw: string | null | undefined): ApiServerConfig {
  if (!raw) return getDefaultServerConfig();
  try {
    const parsed = JSON.parse(raw) as Partial<ApiServerConfig>;
    if (
      (parsed.preset === 'staging' || parsed.preset === 'local' || parsed.preset === 'custom') &&
      typeof parsed.baseUrl === 'string' &&
      parsed.baseUrl.trim()
    ) {
      return {
        preset: parsed.preset,
        baseUrl: normalizeBaseUrl(parsed.baseUrl),
        useProxy: typeof parsed.useProxy === 'boolean' ? parsed.useProxy : true,
      };
    }
  } catch (err) {
    console.warn('[SSR] Invalid stored server config, falling back to default:', err);
  }
  return getDefaultServerConfig();
}

export function parseStoredSession(raw: string | null | undefined): AuthSession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (
      !parsed ||
      typeof parsed.accessToken !== 'string' ||
      !parsed.accessToken ||
      !parsed.account ||
      parsed.account.isSuperAdmin !== true
    ) {
      return null;
    }
    if (typeof parsed.expiresAt === 'number' && Date.now() >= parsed.expiresAt) {
      return null;
    }
    return parsed as AuthSession;
  } catch (err) {
    console.warn('[SSR] Invalid stored session JSON:', err);
    return null;
  }
}

export function readSsrStateFromCookies(
  url: string,
  cookieHeader?: string
): SsrBootstrapState {
  const cookies = parseCookieHeader(cookieHeader);
  const savedTheme = cookies[THEME_COOKIE_KEY];
  const hasExplicitTheme = savedTheme === 'light' || savedTheme === 'dark';

  return {
    url,
    theme: hasExplicitTheme ? savedTheme : 'light',
    hasExplicitTheme,
    serverConfig: parseStoredServerConfig(cookies[SERVER_CONFIG_COOKIE_KEY]),
    session: parseStoredSession(cookies[SESSION_COOKIE_KEY]),
  };
}

export function setBrowserCookie(name: string, value: string, maxAgeSeconds = 60 * 60 * 24 * 30): void {
  if (typeof document === 'undefined') return;
  try {
    const encoded = encodeURIComponent(value);
    if (encoded.length > MAX_COOKIE_VALUE_LENGTH) return;
    const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
    const parts = [
      `${name}=${encoded}`,
      'Path=/',
      `Max-Age=${Math.max(0, Math.floor(maxAgeSeconds))}`,
      'SameSite=Lax',
    ];
    if (isSecure) parts.push('Secure');
    document.cookie = parts.join('; ');
  } catch (err) {
    console.warn(`[SSR] Failed to set cookie "${name}":`, err);
  }
}

export function clearBrowserCookie(name: string): void {
  if (typeof document === 'undefined') return;
  try {
    const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:';
    document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax${isSecure ? '; Secure' : ''}`;
  } catch (err) {
    console.warn(`[SSR] Failed to clear cookie "${name}":`, err);
  }
}

export function readClientSsrState(): SsrBootstrapState | null {
  if (typeof window === 'undefined') return null;
  return window.__SAC_SSR_STATE__ ?? null;
}

export function serializeSsrStateForHtml(state: SsrBootstrapState): string {
  return JSON.stringify(state)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}
