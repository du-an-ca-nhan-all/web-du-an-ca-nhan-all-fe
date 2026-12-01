import { useMemo, useState } from 'react';
import type { OrganizationsPanelProps } from './types';
import { useOrgMemberRemove } from './useOrgMemberRemove';
import { useOrgPullSync } from './useOrgPullSync';
import { filterOrganizations, isAdminMember, sortOrgMembers } from './utils';

type UseOrganizationsPanelParams = Pick<
  OrganizationsPanelProps,
  'organizations' | 'repositories' | 'tokens' | 'onRefreshOrganizations' | 'onAuthFailure'
>;

export function useOrganizationsPanel({
  organizations,
  repositories,
  tokens,
  onRefreshOrganizations,
  onAuthFailure,
}: UseOrganizationsPanelParams) {
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteInitialOrg, setInviteInitialOrg] = useState<string | null>(null);

  const pullSync = useOrgPullSync({
    onRefreshOrganizations,
    onAuthFailure,
    setActionError,
  });

  const memberRemove = useOrgMemberRemove({
    onRefreshOrganizations,
    onAuthFailure,
    setActionError,
  });

  const activeTokens = useMemo(
    () => tokens.filter((t) => Boolean(t.id) && Boolean(t.isActive)),
    [tokens]
  );

  const activeTokenUsernames = useMemo(() => {
    const set = new Set<string>();
    for (const t of activeTokens) {
      if (t.accountUsername?.trim()) {
        set.add(t.accountUsername.trim().toLowerCase());
      }
    }
    return set;
  }, [activeTokens]);

  const repoCountByOrg = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of repositories) {
      const key = (r.org || '').trim().toLowerCase();
      if (!key) continue;
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [repositories]);

  const allOrgSlugs = useMemo(
    () =>
      organizations
        .map((o) => (o.org || '').trim())
        .filter((slug) => slug.length > 0),
    [organizations]
  );

  const unsyncedOrgSlugs = useMemo(
    () =>
      organizations
        .filter((o) => {
          const slug = (o.org || '').trim();
          if (!slug) return false;
          const members = sortOrgMembers(o.ownerAccountUsernames);
          return members.filter(isAdminMember).length === 0;
        })
        .map((o) => o.org!.trim()),
    [organizations]
  );

  const visibleOrgs = useMemo(
    () => filterOrganizations(organizations, search),
    [organizations, search]
  );

  const openInviteModal = (orgSlug: string | null) => {
    setInviteInitialOrg(orgSlug);
    setInviteModalOpen(true);
  };

  const closeInviteModal = () => {
    setInviteModalOpen(false);
  };

  return {
    search,
    setSearch,
    actionError,
    inviteModalOpen,
    inviteInitialOrg,
    openInviteModal,
    closeInviteModal,
    activeTokens,
    activeTokenUsernames,
    repoCountByOrg,
    allOrgSlugs,
    unsyncedOrgSlugs,
    unsyncedCount: unsyncedOrgSlugs.length,
    visibleOrgs,
    ...pullSync,
    ...memberRemove,
  };
}
