import { getDefaultServerConfig, normalizeBaseUrl } from '../api/serverConfig';
import type { ApiServerConfig, AuthSession } from '../types/api';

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
      };
    }
  } catch (err) {
    console.warn('[Storage] Invalid stored server config, falling back to default:', err);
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
    console.warn('[Storage] Invalid stored session JSON:', err);
    return null;
  }
}
