import type {
  GitHubTokenOrgAccessCheckResponse,
  GitHubTokenResponse,
  GitHubOrganizationResponse,
} from '../../../api';
import type { OrgResultsMap } from './types';

/**
 * Derives a token's per-organization access map directly from each organization's
 * synced member list (`ownerAccountUsernames`). Organizations whose member list
 * has not been synced yet are left unset so the UI displays them as unchecked.
 */
export function deriveOrgResultsFromMembers(
  token: GitHubTokenResponse | null | undefined,
  organizations: GitHubOrganizationResponse[]
): OrgResultsMap {
  const username = (token?.accountUsername || '').trim().toLowerCase();
  if (!username || organizations.length === 0) return {};

  const map: OrgResultsMap = {};
  for (const orgEntity of organizations) {
    const orgSlug = (orgEntity.org || '').trim();
    if (!orgSlug) continue;

    const members = orgEntity.ownerAccountUsernames ?? [];
    if (members.length === 0) continue;

    const matched = members.find(
      (m) => (m.accountUsername || '').trim().toLowerCase() === username
    );
    const key = orgSlug.toLowerCase();

    if (matched) {
      map[key] = {
        org: orgSlug,
        accessible: true,
        role: (matched.role || 'member').trim().toLowerCase(),
        state: 'active',
        isActive: token?.isActive,
        isSuperToken: token?.isSuperToken,
      };
    } else {
      map[key] = {
        org: orgSlug,
        accessible: false,
        isActive: token?.isActive,
        isSuperToken: token?.isSuperToken,
      };
    }
  }
  return map;
}

export function mergeMemberAndLiveOrgResults(
  derived: OrgResultsMap,
  liveOverrides?: Record<string, GitHubTokenOrgAccessCheckResponse>
): OrgResultsMap {
  if (!liveOverrides) return derived;
  return { ...derived, ...liveOverrides };
}
