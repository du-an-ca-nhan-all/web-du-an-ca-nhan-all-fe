import type { AccountResponse, ServiceRolesCatalogResponse } from '../../../types/api';
import { useAccountDetail } from './useAccountDetail';
import { useAccountRoles } from './useAccountRoles';

interface UseAccountInspectorParams {
  account: AccountResponse | null;
  catalog: ServiceRolesCatalogResponse | null;
  knownServices: string[];
  onAccountUpdated: (updated: AccountResponse) => void;
  onAuthFailure: (message: string) => void;
}

export function useAccountInspector({
  account,
  catalog,
  knownServices,
  onAccountUpdated,
  onAuthFailure,
}: UseAccountInspectorParams) {
  const { detail, refreshing, fetchError, applyUpdatedDetail, handleManualRefresh } =
    useAccountDetail({
      account,
      onAccountUpdated,
      onAuthFailure,
    });

  const roles = useAccountRoles({
    accountId: account?.id,
    detail,
    catalog,
    knownServices,
    onDetailUpdated: applyUpdatedDetail,
    onAuthFailure,
  });

  return {
    detail,
    refreshing,
    fetchError,
    handleManualRefresh,
    ...roles,
  };
}
