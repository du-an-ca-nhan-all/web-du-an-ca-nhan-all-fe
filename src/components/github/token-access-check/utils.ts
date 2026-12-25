import type {
  GitHubOrgAutoJoinResponse,
  GitHubTokenOrgAccessCheckResponse,
  GitHubTokenRepoAccessCheckResponse,
  GitHubTokenResponse,
  GitHubOrganizationResponse,
  RepositoryEntity,
} from '../../../api';
import {
  buildGitHubOrgUrl,
  buildGitHubRepoUrl,
  isAuthApiError,
} from '../../../utils/github';
import type {
  AccessSummaryMetrics,
  NormalizedOrgTarget,
  NormalizedRepoTarget,
  OrgResultsMap,
  RepoResultsMap,
  StatusFilter,
} from './types';

export { buildGitHubOrgUrl, buildGitHubRepoUrl, isAuthApiError };

export const STATUS_FILTER_OPTIONS: ReadonlyArray<{ id: StatusFilter; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'ok', label: 'Đạt' },
  { id: 'issues', label: 'Thiếu quyền' },
  { id: 'unchecked', label: 'Chưa check' },
];

export function getTokenLabel(token: GitHubTokenResponse): string {
  return token.accountUsername
    ? `@${token.accountUsername}`
    : token.accountName || token.tokenPreview || token.id || '';
}

export function normalizeOrganizations(
  organizations: GitHubOrganizationResponse[]
): NormalizedOrgTarget[] {
  return organizations
    .map((o) => ({
      org: (o.org || '').trim(),
      name: o.name?.trim() || '',
      adminCount: (o.ownerAccountUsernames ?? []).filter(
        (m) => (m.role || '').trim().toLowerCase() === 'admin'
      ).length,
    }))
    .filter((o) => o.org.length > 0);
}

export function normalizeRepositories(
  repositories: RepositoryEntity[]
): NormalizedRepoTarget[] {
  const seen = new Set<string>();
  const list: NormalizedRepoTarget[] = [];
  for (const r of repositories) {
    const rawFull = (r.fullRepository || '').trim();
    const org = (r.org || (rawFull.includes('/') ? rawFull.split('/')[0] : '')).trim();
    const repoName = (
      r.repoName || (rawFull.includes('/') ? rawFull.split('/').slice(1).join('/') : rawFull)
    ).trim();
    if (!org || !repoName) continue;
    const fullRepository = `${org}/${repoName}`;
    const key = fullRepository.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    list.push({ key, org, repoName, fullRepository });
  }
  return list;
}

export function filterScopedRepos(
  repos: NormalizedRepoTarget[],
  selectedRepoOrg: string
): NormalizedRepoTarget[] {
  if (!selectedRepoOrg) return repos;
  const lower = selectedRepoOrg.toLowerCase();
  return repos.filter((r) => r.org.toLowerCase() === lower);
}

export function hasOrgAdminAccess(res?: GitHubTokenOrgAccessCheckResponse): boolean {
  return Boolean(res?.accessible && (res.role || '').trim().toLowerCase() === 'admin');
}

export function filterMissingAccessOrgs(
  orgs: NormalizedOrgTarget[],
  orgResults: OrgResultsMap
): NormalizedOrgTarget[] {
  return orgs.filter((item) => {
    const res = orgResults[item.org.toLowerCase()];
    return Boolean(res && !hasOrgAdminAccess(res));
  });
}

export function filterVisibleOrgs(
  orgs: NormalizedOrgTarget[],
  orgResults: OrgResultsMap,
  statusFilter: StatusFilter,
  search: string
): NormalizedOrgTarget[] {
  const q = search.trim().toLowerCase();
  return orgs.filter((item) => {
    const res = orgResults[item.org.toLowerCase()];
    const hasAdmin = hasOrgAdminAccess(res);
    if (statusFilter === 'ok' && !hasAdmin) return false;
    if (statusFilter === 'issues' && (!res || hasAdmin)) return false;
    if (statusFilter === 'unchecked' && Boolean(res)) return false;
    if (q) {
      const hay =
        `${item.org} ${item.name} ${res?.role ?? ''} ${res?.state ?? ''} ${res?.error ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterVisibleRepos(
  repos: NormalizedRepoTarget[],
  repoResults: RepoResultsMap,
  statusFilter: StatusFilter,
  search: string
): NormalizedRepoTarget[] {
  const q = search.trim().toLowerCase();
  return repos.filter((item) => {
    const res = repoResults[item.key];
    const ok = Boolean(res?.accessible && res?.canPush);
    if (statusFilter === 'ok' && !ok) return false;
    if (statusFilter === 'issues' && (!res || ok)) return false;
    if (statusFilter === 'unchecked' && Boolean(res)) return false;
    if (q) {
      const hay =
        `${item.fullRepository} ${item.org} ${item.repoName} ${res?.error ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function computeAccessSummary(
  orgResults: OrgResultsMap,
  scopedRepos: NormalizedRepoTarget[],
  repoResults: RepoResultsMap
): AccessSummaryMetrics {
  const checkedOrgValues = Object.values(orgResults);
  const okOrgCount = checkedOrgValues.filter((o) => hasOrgAdminAccess(o)).length;
  const issueOrgCount = checkedOrgValues.length - okOrgCount;

  const scopedRepoResults = scopedRepos
    .map((r) => repoResults[r.key])
    .filter((r): r is GitHubTokenRepoAccessCheckResponse => Boolean(r));
  const okRepoCount = scopedRepoResults.filter((r) => r.accessible && r.canPush).length;
  const issueRepoCount = scopedRepoResults.length - okRepoCount;

  return {
    checkedOrgCount: checkedOrgValues.length,
    okOrgCount,
    issueOrgCount,
    checkedRepoCount: scopedRepoResults.length,
    okRepoCount,
    issueRepoCount,
  };
}

export function buildGrantedOrgResult(
  prev: GitHubTokenOrgAccessCheckResponse | undefined,
  orgSlug: string,
  joinRes: GitHubOrgAutoJoinResponse,
  token: Pick<GitHubTokenResponse, 'isActive' | 'isSuperToken'>
): GitHubTokenOrgAccessCheckResponse {
  return {
    ...prev,
    org: joinRes.org || orgSlug,
    accessible: true,
    role: joinRes.role || 'admin',
    state: joinRes.state || 'active',
    error: undefined,
    isActive: prev?.isActive ?? token.isActive,
    isSuperToken: prev?.isSuperToken ?? token.isSuperToken,
  };
}

export function buildFailedOrgResult(
  prev: GitHubTokenOrgAccessCheckResponse | undefined,
  orgSlug: string,
  errorMessage: string,
  preservePrev = false
): GitHubTokenOrgAccessCheckResponse {
  if (preservePrev) {
    return {
      ...prev,
      org: prev?.org || orgSlug,
      accessible: prev?.accessible ?? false,
      error: errorMessage,
    };
  }
  return {
    org: orgSlug,
    accessible: false,
    error: errorMessage,
  };
}

export function buildFailedRepoResult(
  target: NormalizedRepoTarget,
  errorMessage: string
): GitHubTokenRepoAccessCheckResponse {
  return {
    org: target.org,
    repoName: target.repoName,
    fullRepository: target.fullRepository,
    accessible: false,
    canPush: false,
    canAdmin: false,
    error: errorMessage,
  };
}

export function formatAutoJoinDescription(
  joinRes: GitHubOrgAutoJoinResponse,
  orgSlug: string
): string {
  if (joinRes.message?.trim()) return joinRes.message.trim();
  const orgName = joinRes.org || orgSlug;
  const parts: string[] = [];
  if (joinRes.status === 'ALREADY_ADMIN') {
    parts.push(`Đã có quyền admin tại ${orgName}`);
  } else if (joinRes.status === 'PROMOTED_TO_ADMIN') {
    parts.push(`Đã nâng cấp lên quyền admin tại ${orgName}`);
  } else if (joinRes.status === 'ACCEPTED_EXISTING_INVITATION') {
    parts.push(`Đã đồng ý lời mời sẵn có vào ${orgName}`);
  } else {
    parts.push(`Đã mời quyền admin và đồng ý vào ${orgName}`);
  }
  if (joinRes.managerUsername) parts.push(`Admin: @${joinRes.managerUsername}`);
  if (joinRes.role) parts.push(`Role: ${joinRes.role}`);
  return parts.join(' · ');
}
