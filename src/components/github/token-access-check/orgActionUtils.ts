import type {
  GitHubOrgLeaveResponse,
  GitHubTokenOrgAccessCheckResponse,
  GitHubTokenResponse,
} from '../../../api';
import type { NormalizedOrgTarget, OrgResultsMap } from './types';

export function hasOrgMembership(res?: GitHubTokenOrgAccessCheckResponse): boolean {
  return Boolean(
    res?.accessible || (res?.state || '').trim().toLowerCase() === 'pending'
  );
}

export function filterJoinedOrgs(
  orgs: NormalizedOrgTarget[],
  orgResults: OrgResultsMap
): NormalizedOrgTarget[] {
  return orgs.filter((item) => hasOrgMembership(orgResults[item.org.toLowerCase()]));
}

export function buildLeftOrgResult(
  prev: GitHubTokenOrgAccessCheckResponse | undefined,
  orgSlug: string,
  leaveRes: GitHubOrgLeaveResponse,
  token: Pick<GitHubTokenResponse, 'isActive' | 'isSuperToken'>
): GitHubTokenOrgAccessCheckResponse {
  return {
    ...prev,
    org: leaveRes.org || orgSlug,
    accessible: false,
    role: undefined,
    state: undefined,
    error: undefined,
    isActive: prev?.isActive ?? token.isActive,
    isSuperToken: prev?.isSuperToken ?? token.isSuperToken,
  };
}

export function formatLeaveOrgDescription(
  leaveRes: GitHubOrgLeaveResponse,
  orgSlug: string
): string {
  const orgName = leaveRes.org || orgSlug;
  if (leaveRes.status === 'ALREADY_NOT_MEMBER') {
    return `Tài khoản đã không còn trong ${orgName}`;
  }
  const parts = [`Đã rời khỏi ${orgName}`];
  if (leaveRes.performedByUsername) {
    parts.push(`Thực hiện bởi: @${leaveRes.performedByUsername}`);
  }
  return parts.join(' · ');
}
