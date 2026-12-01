import type { AccountResponse } from '../../types/api';

export type StatusFilter = 'all' | 'active' | 'other';
export type SortField = 'id' | 'username' | 'createdAt';
export type SortDirection = 'asc' | 'desc';

export interface AccountStats {
  total: number;
  superAdmins: number;
  active: number;
  servicesCount: number;
}

export interface FilterSortOptions {
  searchQuery: string;
  statusFilter: StatusFilter;
  serviceFilter: string;
  sortField: SortField;
  sortDir: SortDirection;
}

export function computeAccountStats(accounts: AccountResponse[]): AccountStats {
  const total = accounts.length;
  const superAdmins = accounts.filter((acc) => acc.isSuperAdmin).length;
  const active = accounts.filter((acc) => (acc.status || '').toUpperCase() === 'ACTIVE').length;
  const servicesUsed = new Set<string>();
  accounts.forEach((acc) => {
    Object.keys(acc.serviceRoles || {}).forEach((svc) => servicesUsed.add(svc));
  });

  return {
    total,
    superAdmins,
    active,
    servicesCount: servicesUsed.size,
  };
}

export function filterAndSortAccounts(
  accounts: AccountResponse[],
  { searchQuery, statusFilter, serviceFilter, sortField, sortDir }: FilterSortOptions
): AccountResponse[] {
  const q = searchQuery.trim().toLowerCase();

  const matched = accounts.filter((acc) => {
    if (statusFilter === 'active' && (acc.status || '').toUpperCase() !== 'ACTIVE') {
      return false;
    }
    if (statusFilter === 'other' && (acc.status || '').toUpperCase() === 'ACTIVE') {
      return false;
    }

    if (serviceFilter === '__unassigned__') {
      if (Object.keys(acc.serviceRoles || {}).length > 0) return false;
    } else if (serviceFilter !== 'all') {
      if (!acc.serviceRoles || !(serviceFilter in acc.serviceRoles)) return false;
    }

    if (!q) return true;
    const roleTokens = Object.entries(acc.serviceRoles || {})
      .map(([k, v]) => `${k} ${v}`)
      .join(' ')
      .toLowerCase();

    return (
      String(acc.id).includes(q) ||
      acc.username.toLowerCase().includes(q) ||
      (acc.fullName || '').toLowerCase().includes(q) ||
      (acc.email || '').toLowerCase().includes(q) ||
      roleTokens.includes(q)
    );
  });

  return [...matched].sort((a, b) => {
    let cmp = 0;
    if (sortField === 'id') {
      cmp = a.id - b.id;
    } else if (sortField === 'username') {
      cmp = a.username.localeCompare(b.username);
    } else {
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      cmp = timeA - timeB;
    }
    return sortDir === 'asc' ? cmp : -cmp;
  });
}
