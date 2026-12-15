import type { BearerSecurityData } from './client';
import type { RepositoryEntity } from './generated/data-contracts';
import type { HttpClient, RequestParams } from './generated/http-client';

export interface GitHubRepoDomainStatsResponse {
  org?: string | null;
  totalCount: number;
  withDomainCount: number;
  withoutDomainCount: number;
}

export function fetchGitHubRepositoriesWithoutDomain(
  http: HttpClient<BearerSecurityData>,
  org?: string,
  params: RequestParams = {}
) {
  const cleanOrg = org?.trim();
  return http.request<RepositoryEntity[], unknown>({
    path: '/v1/github/repositories/without-domain',
    method: 'GET',
    query: cleanOrg ? { org: cleanOrg } : undefined,
    secure: true,
    ...params,
  });
}

export function fetchGitHubRepositoryDomainStats(
  http: HttpClient<BearerSecurityData>,
  org?: string,
  params: RequestParams = {}
) {
  const cleanOrg = org?.trim();
  return http.request<GitHubRepoDomainStatsResponse, unknown>({
    path: '/v1/github/repositories/stats',
    method: 'GET',
    query: cleanOrg ? { org: cleanOrg } : undefined,
    secure: true,
    ...params,
  });
}
