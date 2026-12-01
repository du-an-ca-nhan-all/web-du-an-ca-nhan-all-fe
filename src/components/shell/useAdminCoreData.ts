import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AdminModuleId } from '../../config/modules';
import {
  ApiClientError,
  getAllAccounts,
  getServiceRolesCatalog,
} from '../../services/accountApi';
import type {
  AccountResponse,
  ApiServerConfig,
  AuthSession,
  ServiceRolesCatalogResponse,
} from '../../types/api';
import { isAuthApiError } from '../../utils/github';

interface UseAdminCoreDataParams {
  session: AuthSession | null;
  serverConfig: ApiServerConfig;
  onAuthFailure: (message: string) => void;
}

export function useAdminCoreData({
  session,
  serverConfig,
  onAuthFailure,
}: UseAdminCoreDataParams) {
  const [accounts, setAccounts] = useState<AccountResponse[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);
  const [accountsError, setAccountsError] = useState<string | null>(null);

  const [catalog, setCatalog] = useState<ServiceRolesCatalogResponse | null>(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    if (!session) return;
    setAccountsLoading(true);
    setAccountsError(null);
    try {
      const list = await getAllAccounts(serverConfig, session);
      setAccounts(list);
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      setAccountsError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể tải danh sách tài khoản từ máy chủ.'
      );
    } finally {
      setAccountsLoading(false);
    }
  }, [serverConfig, session, onAuthFailure]);

  const fetchCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const data = await getServiceRolesCatalog(serverConfig, undefined, session);
      setCatalog(data);
    } catch (err) {
      setCatalogError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể tải danh mục vai trò theo dịch vụ.'
      );
    } finally {
      setCatalogLoading(false);
    }
  }, [serverConfig, session]);

  useEffect(() => {
    void fetchAccounts();
    void fetchCatalog();
  }, [fetchAccounts, fetchCatalog]);

  const knownServices = useMemo(() => {
    const set = new Set<string>();
    if (catalog?.serviceRoles) {
      Object.keys(catalog.serviceRoles).forEach((service) => set.add(service));
    }
    accounts.forEach((acc) => {
      Object.keys(acc.serviceRoles || {}).forEach((service) => set.add(service));
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [accounts, catalog]);

  const upsertAccount = useCallback((updated: AccountResponse) => {
    setAccounts((prev) => {
      const exists = prev.some((item) => item.id === updated.id);
      if (!exists) return [updated, ...prev];
      return prev.map((item) => (item.id === updated.id ? updated : item));
    });
  }, []);

  const addAccountAndRefresh = useCallback(
    (created: AccountResponse) => {
      if (created.id) {
        setAccounts((prev) => {
          if (prev.some((item) => item.id === created.id)) return prev;
          return [...prev, created];
        });
      }
      void fetchAccounts();
    },
    [fetchAccounts]
  );

  const refreshActiveView = useCallback(
    (activeModuleId: AdminModuleId) => {
      if (activeModuleId === 'roles') {
        void fetchCatalog();
        void fetchAccounts();
      } else {
        void fetchAccounts();
        void fetchCatalog();
      }
    },
    [fetchAccounts, fetchCatalog]
  );

  return {
    accounts,
    accountsLoading,
    accountsError,
    catalog,
    catalogLoading,
    catalogError,
    knownServices,
    fetchAccounts,
    fetchCatalog,
    upsertAccount,
    addAccountAndRefresh,
    refreshActiveView,
  };
}
