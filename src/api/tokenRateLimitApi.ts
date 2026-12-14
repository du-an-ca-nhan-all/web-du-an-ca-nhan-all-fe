import type { BearerSecurityData } from './client';
import type { HttpClient, RequestParams } from './generated/http-client';

export interface GitHubRateLimitBucket {
  resource?: string;
  window?: 'hour' | 'minute' | string;
  limit: number;
  used: number;
  remaining: number;
  resetEpochSeconds?: number;
  resetAt?: string;
  secondsUntilReset?: number;
}

export interface GitHubTokenRateLimitResponse {
  id?: string;
  tokenPreview?: string;
  isSuperToken?: boolean;
  isActive?: boolean;
  accountUsername?: string;
  ok: boolean;
  httpStatus?: number;
  message?: string;
  core?: GitHubRateLimitBucket | null;
  graphql?: GitHubRateLimitBucket | null;
  search?: GitHubRateLimitBucket | null;
  codeSearch?: GitHubRateLimitBucket | null;
  checkedAt?: string;
}

export function fetchGitHubTokenRateLimit(
  http: HttpClient<BearerSecurityData>,
  tokenId: string,
  params: RequestParams = {}
) {
  return http.request<GitHubTokenRateLimitResponse, unknown>({
    path: `/v1/github/tokens/${encodeURIComponent(tokenId)}/rate-limit`,
    method: 'GET',
    secure: true,
    ...params,
  });
}
