import { useCallback, useEffect, useRef, useState } from 'react';
import type { AccountResponse } from '../../../types/api';
import { ApiClientError, getAccountById } from '../../../services/accountApi';
import { useAuth } from '../../../context/AuthContext';

export function isAuthFailureError(err: unknown): err is ApiClientError {
  return err instanceof ApiClientError && (err.status === 401 || err.status === 403);
}

interface UseAccountDetailParams {
  account: AccountResponse | null;
  onAccountUpdated: (updated: AccountResponse) => void;
  onAuthFailure: (message: string) => void;
}

export function useAccountDetail({
  account,
  onAccountUpdated,
  onAuthFailure,
}: UseAccountDetailParams) {
  const { serverConfig, session } = useAuth();
  const mountedRef = useRef(true);

  const [detail, setDetail] = useState<AccountResponse | null>(account);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Sync drawer when selected account changes and fetch latest from GET /v1/account/{id}
  useEffect(() => {
    if (!account) {
      setDetail(null);
      return;
    }
    setDetail(account);
    setFetchError(null);

    if (!session) return;
    let cancelled = false;

    const loadFresh = async () => {
      setRefreshing(true);
      try {
        const fresh = await getAccountById(serverConfig, session, account.id);
        if (!cancelled) {
          setDetail(fresh);
          onAccountUpdated(fresh);
        }
      } catch (err) {
        if (cancelled) return;
        if (isAuthFailureError(err)) {
          onAuthFailure(err.message);
          return;
        }
        setFetchError(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể tải thông tin chi tiết mới nhất từ máy chủ.'
        );
      } finally {
        if (!cancelled) setRefreshing(false);
      }
    };

    void loadFresh();
    return () => {
      cancelled = true;
    };
  }, [account?.id]);

  const applyUpdatedDetail = useCallback(
    (updated: AccountResponse) => {
      setDetail(updated);
      onAccountUpdated(updated);
    },
    [onAccountUpdated]
  );

  const handleManualRefresh = useCallback(async () => {
    if (!session || !detail) return;
    setRefreshing(true);
    setFetchError(null);
    try {
      const fresh = await getAccountById(serverConfig, session, detail.id);
      if (!mountedRef.current) return;
      applyUpdatedDetail(fresh);
    } catch (err) {
      if (!mountedRef.current) return;
      if (isAuthFailureError(err)) {
        onAuthFailure(err.message);
        return;
      }
      setFetchError(
        err instanceof ApiClientError ? err.message : 'Không thể làm mới chi tiết tài khoản.'
      );
    } finally {
      if (mountedRef.current) setRefreshing(false);
    }
  }, [applyUpdatedDetail, detail, onAuthFailure, serverConfig, session]);

  return {
    detail,
    refreshing,
    fetchError,
    applyUpdatedDetail,
    handleManualRefresh,
  };
}
