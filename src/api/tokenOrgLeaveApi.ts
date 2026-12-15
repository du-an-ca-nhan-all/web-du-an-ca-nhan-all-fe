import type { BearerSecurityData } from './client';
import type { HttpClient, RequestParams } from './generated/http-client';

export interface GitHubOrgLeaveResponse {
  org?: string;
  targetTokenId?: string;
  targetUsername?: string;
  performedByTokenId?: string | null;
  performedByUsername?: string | null;
  status?: 'LEFT' | 'ALREADY_NOT_MEMBER' | string;
  message?: string;
}

export function leaveGitHubTokenOrganization(
  http: HttpClient<BearerSecurityData>,
  tokenId: string,
  org: string,
  params: RequestParams = {}
) {
  return http.request<GitHubOrgLeaveResponse, unknown>({
    path: `/v1/github/tokens/${encodeURIComponent(tokenId)}/organizations/${encodeURIComponent(org)}/leave`,
    method: 'POST',
    secure: true,
    ...params,
  });
}
