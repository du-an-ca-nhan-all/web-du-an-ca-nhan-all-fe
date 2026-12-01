import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { AccountResponse, ServiceRolesCatalogResponse } from '../types/api';
import { useAuth } from '../context/AuthContext';
import { ApiClientError, getServiceRolesCatalog } from '../services/accountApi';
import { RolesCatalogToolbar } from './roles/RolesCatalogToolbar';
import { ServiceRolesTable } from './roles/ServiceRolesTable';

interface RolesCatalogViewProps {
  catalog: ServiceRolesCatalogResponse | null;
  accounts: AccountResponse[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onJumpToServiceAccounts: (serviceCode: string) => void;
}

export function RolesCatalogView({
  catalog,
  accounts,
  loading,
  error,
  onRefresh,
  onJumpToServiceAccounts,
}: RolesCatalogViewProps) {
  const { serverConfig, session } = useAuth();
  const [queryInput, setQueryInput] = useState('');
  const [activeServerQuery, setActiveServerQuery] = useState('');
  const [filteredCatalog, setFilteredCatalog] = useState<ServiceRolesCatalogResponse | null>(null);
  const [queryLoading, setQueryLoading] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);

  const displayedCatalog = activeServerQuery ? filteredCatalog : catalog;

  const accountCountsByService = useMemo(() => {
    const counts: Record<string, number> = {};
    accounts.forEach((acc) => {
      Object.keys(acc.serviceRoles || {}).forEach((svc) => {
        counts[svc] = (counts[svc] || 0) + 1;
      });
    });
    return counts;
  }, [accounts]);

  const serviceEntries = useMemo(() => {
    if (!displayedCatalog?.serviceRoles) return [];
    return Object.entries(displayedCatalog.serviceRoles).sort(([a], [b]) => a.localeCompare(b));
  }, [displayedCatalog]);

  const handleServerQuery = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = queryInput.trim();
    setQueryError(null);

    if (!trimmed) {
      setActiveServerQuery('');
      setFilteredCatalog(null);
      return;
    }

    setQueryLoading(true);
    try {
      const result = await getServiceRolesCatalog(serverConfig, trimmed, session);
      setActiveServerQuery(trimmed);
      setFilteredCatalog(result);
    } catch (err) {
      setQueryError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể truy vấn danh mục vai trò cho mã dịch vụ này.'
      );
    } finally {
      setQueryLoading(false);
    }
  };

  const handleResetQuery = () => {
    setQueryInput('');
    setActiveServerQuery('');
    setFilteredCatalog(null);
    setQueryError(null);
  };

  const activeError = queryError || error;
  const isLoading = queryLoading || (loading && !displayedCatalog);

  return (
    <div className="space-y-6">
      <RolesCatalogToolbar
        globalRole={displayedCatalog?.globalRole || 'SUPER_ADMIN'}
        serviceCount={serviceEntries.length}
        queryInput={queryInput}
        onQueryInputChange={setQueryInput}
        activeServerQuery={activeServerQuery}
        queryLoading={queryLoading}
        onSubmit={handleServerQuery}
        onResetQuery={handleResetQuery}
        activeError={activeError}
        onRefresh={onRefresh}
      />

      <ServiceRolesTable
        serviceEntries={serviceEntries}
        accountCountsByService={accountCountsByService}
        isLoading={isLoading}
        activeServerQuery={activeServerQuery}
        onResetQuery={handleResetQuery}
        onJumpToServiceAccounts={onJumpToServiceAccounts}
      />
    </div>
  );
}
