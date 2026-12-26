import { useMemo, useState } from 'react';
import {
  isConfirmedDeleted,
  isConfirmedFlagged,
  type ExistenceFilter,
} from '../existence/existenceStatus';
import type { OrganizationsPanelProps } from './types';
import { useOrgDelete } from './useOrgDelete';
import { useOrgExistenceCheck } from './useOrgExistenceCheck';
import { useOrgMemberRemove } from './useOrgMemberRemove';
import { useOrgPullSync } from './useOrgPullSync';
import { filterOrganizations, isAdminMember, sortOrgMembers } from './utils';

type UseOrganizationsPanelParams = Pick<
  OrganizationsPanelProps,
  | 'organizations'
  | 'repositories'
  | 'tokens'
  | 'onRefreshOrganizations'
  | 'onRefreshRepositories'
  | 'onAuthFailure'
>;

export function useOrganizationsPanel({
  organizations,
  repositories,
  tokens,
  onRefreshOrganizations,
  onRefreshRepositories,
  onAuthFailure,
}: UseOrganizationsPanelParams) {
  const [search, setSearch] = useState('');
  const [existenceFilter, setExistenceFilter] = useState<ExistenceFilter>('all');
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

  const existenceCheck = useOrgExistenceCheck({
    onRefreshOrganizations,
    onRefreshRepositories,
    onAuthFailure,
    setActionError,
  });

  const orgDelete = useOrgDelete({
    onRefreshOrganizations,
    onRefreshRepositories,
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
    for (const o of organizations) {
      const key = (o.org || '').trim().toLowerCase();
      if (key && typeof o.repoCount === 'number') {
        map.set(key, o.repoCount);
      }
    }
    return map;
  }, [organizations, repositories]);

  const allOrgSlugs = useMemo(
    () =>
      organizations
        .map((o) => (o.org || '').trim())
        .filter((slug) => slug.length > 0),
    [organizations]
  );

  const deletedOrgs = useMemo(
    () =>
      organizations
        .filter((o) => Boolean(o.org?.trim()) && isConfirmedDeleted(o.existenceStatus))
        .map((o) => {
          const slug = o.org!.trim();
          return {
            org: slug,
            repoCount: o.repoCount ?? repoCountByOrg.get(slug.toLowerCase()) ?? 0,
          };
        }),
    [organizations, repoCountByOrg]
  );

  const flaggedOrgs = useMemo(
    () =>
      organizations
        .filter((o) => Boolean(o.org?.trim()) && isConfirmedFlagged(o.existenceStatus))
        .map((o) => {
          const slug = o.org!.trim();
          return {
            org: slug,
            repoCount: o.repoCount ?? repoCountByOrg.get(slug.toLowerCase()) ?? 0,
          };
        }),
    [organizations, repoCountByOrg]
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
    () => filterOrganizations(organizations, search, existenceFilter),
    [organizations, search, existenceFilter]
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
    existenceFilter,
    setExistenceFilter,
    actionError,
    inviteModalOpen,
    inviteInitialOrg,
    openInviteModal,
    closeInviteModal,
    activeTokens,
    activeTokenUsernames,
    repoCountByOrg,
    allOrgSlugs,
    deletedOrgs,
    flaggedOrgs,
    unsyncedOrgSlugs,
    unsyncedCount: unsyncedOrgSlugs.length,
    visibleOrgs,
    ...pullSync,
    ...memberRemove,
    ...existenceCheck,
    ...orgDelete,
  };
}
