import { Api } from './generated/Api';
import { HttpClient, type HttpResponse } from './generated/http-client';
import { Test } from './generated/Test';
import { V1 } from './generated/V1';
import type { ApiServerConfig, AuthSession } from '../types/api';
import { ApiClientError, normalizeApiError } from './apiError';
import {
  SERVER_PRESETS,
  getDefaultServerConfig,
  isLocalhostUrl,
  normalizeBaseUrl,
} from './serverConfig';

export {
  ApiClientError,
  SERVER_PRESETS,
  getDefaultServerConfig,
  isLocalhostUrl,
  normalizeBaseUrl,
};

export interface BearerSecurityData {
  accessToken: string;
  tokenType?: string;
}

export interface BackendClient {
  http: HttpClient<BearerSecurityData>;
  /** /v1/* endpoints: account, github-upload, postgres-backup, X-video manage */
  v1: V1<BearerSecurityData>;
  /** /api/* endpoints: megaxh, Xvideos */
  api: Api<BearerSecurityData>;
  /** /test/* endpoints: internal test utilities */
  test: Test<BearerSecurityData>;
}

let cacheBustSeq = 0;

function appendCacheBuster(rawUrl: string): string {
  const token = `${Date.now()}_${++cacheBustSeq}`;
  const hashIndex = rawUrl.indexOf('#');
  const basePart = hashIndex >= 0 ? rawUrl.slice(0, hashIndex) : rawUrl;
  const hashPart = hashIndex >= 0 ? rawUrl.slice(hashIndex) : '';
  const separator = basePart.includes('?') ? '&' : '?';
  return `${basePart}${separator}_t=${token}${hashPart}`;
}

const noCacheFetch: typeof fetch = (input, init) => {
  const method = (
    init?.method ||
    (input instanceof Request ? input.method : 'GET')
  ).toUpperCase();

  if (method !== 'GET') {
    return fetch(input, init);
  }

  const nextInit: RequestInit = {
    ...init,
    cache: 'no-store',
  };

  if (typeof input === 'string') {
    return fetch(appendCacheBuster(input), nextInit);
  }

  if (input instanceof URL) {
    const nextUrl = new URL(input.toString());
    nextUrl.searchParams.set('_t', `${Date.now()}_${++cacheBustSeq}`);
    return fetch(nextUrl, nextInit);
  }

  return fetch(new Request(appendCacheBuster(input.url), input), nextInit);
};

/**
 * Creates a typed OpenAPI client bundle (v1, api, test) configured with the active
 * Staging/Local/Custom server, optional CORS proxy header, and Bearer JWT authentication.
 */
export function createBackendClient(
  config: ApiServerConfig,
  session?: Pick<AuthSession, 'accessToken' | 'tokenType'> | null
): BackendClient {
  const normalizedBaseUrl = normalizeBaseUrl(config.baseUrl);
  if (!normalizedBaseUrl) {
    throw new ApiClientError('Vui lòng nhập địa chỉ máy chủ API hợp lệ.', 0, 'INVALID_URL');
  }

  const defaultHeaders: Record<string, string> = {
    Accept: 'application/json, text/plain, */*',
  };

  if (config.useProxy) {
    defaultHeaders['x-target-base-url'] = normalizedBaseUrl;
  }

  if (session?.accessToken) {
    const scheme = session.tokenType?.trim() || 'Bearer';
    defaultHeaders.Authorization = `${scheme} ${session.accessToken}`;
  }

  const http = new HttpClient<BearerSecurityData>({
    baseUrl: config.useProxy ? '/api/proxy' : normalizedBaseUrl,
    customFetch: noCacheFetch,
    baseApiParams: {
      headers: defaultHeaders,
      format: 'json',
    },
    securityWorker: (securityData) => {
      if (!securityData?.accessToken) return {};
      const scheme = securityData.tokenType?.trim() || 'Bearer';
      return {
        headers: {
          Authorization: `${scheme} ${securityData.accessToken}`,
        },
      };
    },
  });

  if (session?.accessToken) {
    http.setSecurityData({
      accessToken: session.accessToken,
      tokenType: session.tokenType || 'Bearer',
    });
  }

  return {
    http,
    v1: new V1(http),
    api: new Api(http),
    test: new Test(http),
  };
}

/**
 * Executes a generated OpenAPI client call, safely handling JSON or plain-text responses
 * (for Springdoc wildcard media-type endpoints) and normalizing failures into ApiClientError.
 */
export async function executeApi<T>(
  requestPromise: Promise<HttpResponse<T, unknown>>,
  useProxy = true
): Promise<T> {
  try {
    const response = await requestPromise;
    if (response.data !== null && response.data !== undefined) {
      return response.data;
    }

    // Fallback when server returned plain text or empty body despite format: 'json'
    if (!response.bodyUsed) {
      const rawText = await response.text();
      if (!rawText) return undefined as T;
      try {
        return JSON.parse(rawText) as T;
      } catch {
        return rawText as unknown as T;
      }
    }

    return response.data;
  } catch (err: unknown) {
    throw await normalizeApiError(err, useProxy);
  }
}
