import { useEffect, useRef, useState } from 'react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import { useToast } from '../../../context/ToastContext';
import type {
  ExistenceCheckBannerItem,
  ExistenceCheckBannerState,
} from '../existence/ExistenceCheckBanner';
import { normalizeExistenceStatus } from '../existence/existenceStatus';
import { isAuthApiError } from './utils';

interface UseOrgExistenceCheckParams {
  onRefreshOrganizations: () => void;
  onRefreshRepositories: () => void;
  onAuthFailure: (message: string) => void;
  setActionError: (message: string | null) => void;
}

function appendBannerItem(
  prev: ExistenceCheckBannerState | null,
  item: ExistenceCheckBannerItem
): ExistenceCheckBannerState | null {
  if (!prev) return prev;
  return {
    ...prev,
    completed: prev.completed + 1,
    existsCount: prev.existsCount + (item.status === 'EXISTS' ? 1 : 0),
    flaggedCount: prev.flaggedCount + (item.status === 'FLAGGED' ? 1 : 0),
    deletedCount: prev.deletedCount + (item.status === 'DELETED' ? 1 : 0),
    unverifiedCount: prev.unverifiedCount + (item.status === 'UNVERIFIED' ? 1 : 0),
    cascadedReposTotal: prev.cascadedReposTotal + (item.cascadedReposCount ?? 0),
    items: [...prev.items, item],
  };
}

export function useOrgExistenceCheck({
  onRefreshOrganizations,
  onRefreshRepositories,
  onAuthFailure,
  setActionError,
}: UseOrgExistenceCheckParams) {
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [checkingAllOrgs, setCheckingAllOrgs] = useState(false);
  const [stoppingCheck, setStoppingCheck] = useState(false);
  const [checkingOrgSlug, setCheckingOrgSlug] = useState<string | null>(null);
  const [checkSummary, setCheckSummary] = useState<ExistenceCheckBannerState | null>(null);

  const stopCheckRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopCheckRef.current = true;
    };
  }, []);

  const handleStopOrgCheck = () => {
    stopCheckRef.current = true;
    setStoppingCheck(true);
  };

  const handleCheckSingleOrg = async (orgSlug: string) => {
    const cleanSlug = orgSlug.trim();
    if (!cleanSlug) return;

    setCheckingOrgSlug(cleanSlug);
    setActionError(null);
    try {
      const res = await executeApi(
        v1.checkOrganizationExistence({ org: encodeURIComponent(cleanSlug) })
      );
      if (!mountedRef.current) return;

      const status = normalizeExistenceStatus(res?.status);
      const cascaded = res?.cascadedReposCount ?? 0;
      setCheckSummary({
        scopeLabel: `Organization ${cleanSlug}`,
        total: 1,
        completed: 1,
        existsCount: status === 'EXISTS' ? 1 : 0,
        flaggedCount: status === 'FLAGGED' ? 1 : 0,
        deletedCount: status === 'DELETED' ? 1 : 0,
        unverifiedCount: status === 'UNVERIFIED' ? 1 : 0,
        cascadedReposTotal: cascaded,
        stopped: false,
        items: [
          {
            target: cleanSlug,
            status,
            message: res?.message,
            cascadedReposCount: cascaded,
          },
        ],
      });

      const description =
        (status === 'DELETED' || status === 'FLAGGED') && cascaded > 0
          ? `${res?.message || (status === 'FLAGGED' ? 'Bị gắn cờ trên GitHub' : 'Đã bị xoá trên GitHub')}. Tự động đánh dấu ${cascaded} repository con là ${status === 'FLAGGED' ? 'Bị gắn cờ' : 'Đã bị xoá'}.`
          : res?.message || `Trạng thái: ${status}`;

      notify({
        tone:
          status === 'EXISTS'
            ? 'success'
            : status === 'DELETED' || status === 'FLAGGED'
              ? 'error'
              : 'info',
        title: `Kiểm tra Org "${cleanSlug}"`,
        description,
      });
      onRefreshOrganizations();
      if (cascaded > 0) onRefreshRepositories();
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      if (!mountedRef.current) return;
      const msg =
        err instanceof ApiClientError
          ? err.message
          : `Không thể kiểm tra trạng thái tồn tại của "${cleanSlug}".`;
      setActionError(msg);
      notify({ tone: 'error', title: `Kiểm tra Org lỗi (${cleanSlug})`, description: msg });
    } finally {
      if (mountedRef.current) setCheckingOrgSlug(null);
    }
  };

  const handleCheckBatchOrgs = async (targetSlugs: string[], scopeLabel: string) => {
    const slugs = Array.from(new Set(targetSlugs.map((s) => s.trim()).filter(Boolean)));
    if (slugs.length === 0) return;

    stopCheckRef.current = false;
    setStoppingCheck(false);
    setCheckingAllOrgs(true);
    setActionError(null);
    setCheckSummary({
      scopeLabel,
      total: slugs.length,
      completed: 0,
      existsCount: 0,
      flaggedCount: 0,
      deletedCount: 0,
      unverifiedCount: 0,
      cascadedReposTotal: 0,
      stopped: false,
      currentTarget: slugs[0],
      items: [],
    });

    let existsCount = 0;
    let flaggedCount = 0;
    let deletedCount = 0;
    let unverifiedCount = 0;
    let cascadedTotal = 0;
    let stoppedEarly = false;
    let authFailed = false;

    try {
      for (const orgSlug of slugs) {
        if (stopCheckRef.current || !mountedRef.current) {
          stoppedEarly = true;
          break;
        }
        setCheckingOrgSlug(orgSlug);
        setCheckSummary((prev) => (prev ? { ...prev, currentTarget: orgSlug } : prev));

        try {
          const res = await executeApi(
            v1.checkOrganizationExistence({ org: encodeURIComponent(orgSlug) })
          );
          if (!mountedRef.current) return;
          const status = normalizeExistenceStatus(res?.status);
          const cascaded = res?.cascadedReposCount ?? 0;
          if (status === 'EXISTS') existsCount += 1;
          else if (status === 'FLAGGED') flaggedCount += 1;
          else if (status === 'DELETED') deletedCount += 1;
          else unverifiedCount += 1;
          cascadedTotal += cascaded;

          setCheckSummary((prev) =>
            appendBannerItem(prev, {
              target: orgSlug,
              status,
              message: res?.message,
              cascadedReposCount: cascaded,
            })
          );
        } catch (err) {
          if (isAuthApiError(err)) {
            authFailed = true;
            onAuthFailure(err.message);
            return;
          }
          if (!mountedRef.current) return;
          unverifiedCount += 1;
          const msg =
            err instanceof ApiClientError
              ? err.message
              : `Lỗi khi kiểm tra Organization "${orgSlug}".`;
          setCheckSummary((prev) =>
            appendBannerItem(prev, { target: orgSlug, status: 'UNVERIFIED', message: msg })
          );
        }
      }
    } finally {
      if (mountedRef.current) {
        setCheckingAllOrgs(false);
        setStoppingCheck(false);
        setCheckingOrgSlug(null);
        setCheckSummary((prev) =>
          prev ? { ...prev, stopped: stoppedEarly, currentTarget: undefined } : prev
        );
      }
    }

    if (authFailed || !mountedRef.current) return;
    onRefreshOrganizations();
    if (cascadedTotal > 0) onRefreshRepositories();

    notify({
      tone: deletedCount > 0 || flaggedCount > 0 ? 'info' : 'success',
      title: stoppedEarly
        ? `Đã dừng kiểm tra (${existsCount + flaggedCount + deletedCount + unverifiedCount}/${slugs.length})`
        : `Hoàn tất kiểm tra ${slugs.length} Organization`,
      description: `Còn tồn tại: ${existsCount} · Bị gắn cờ: ${flaggedCount} · Đã bị xoá: ${deletedCount} · Không thể xác minh: ${unverifiedCount}${
        cascadedTotal > 0 ? ` · ${cascadedTotal} repo con đánh dấu theo` : ''
      }.`,
    });
  };

  return {
    checkingAllOrgs,
    stoppingCheck,
    checkingOrgSlug,
    checkSummary,
    setCheckSummary,
    handleStopOrgCheck,
    handleCheckSingleOrg,
    handleCheckBatchOrgs,
  };
}
