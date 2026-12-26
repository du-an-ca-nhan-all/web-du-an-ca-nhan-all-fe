import { useEffect, useRef, useState } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type RepositoryEntity,
} from '../../../api';
import { useToast } from '../../../context/ToastContext';
import { isAuthApiError } from '../../../utils/github';
import type {
  ExistenceCheckBannerItem,
  ExistenceCheckBannerState,
} from '../existence/ExistenceCheckBanner';
import { normalizeExistenceStatus } from '../existence/existenceStatus';
import { resolveRepositoryIdentity } from './RepositoryRow';

interface UseRepoExistenceCheckParams {
  onRefresh: () => void;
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
    items: [...prev.items, item],
  };
}

export function useRepoExistenceCheck({
  onRefresh,
  onAuthFailure,
  setActionError,
}: UseRepoExistenceCheckParams) {
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [checkingBatch, setCheckingBatch] = useState(false);
  const [stoppingCheck, setStoppingCheck] = useState(false);
  const [checkingRepoKey, setCheckingRepoKey] = useState<string | null>(null);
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

  const handleStopRepoCheck = () => {
    stopCheckRef.current = true;
    setStoppingCheck(true);
  };

  const handleCheckSingleRepo = async (org: string, repoName: string) => {
    const cleanOrg = org.trim();
    const cleanRepo = repoName.trim();
    if (!cleanOrg || !cleanRepo) return;

    const key = `${cleanOrg}/${cleanRepo}`;
    setCheckingRepoKey(key);
    setActionError(null);
    try {
      const res = await executeApi(
        v1.checkRepositoryExistence({
          org: encodeURIComponent(cleanOrg),
          repo: encodeURIComponent(cleanRepo),
        })
      );
      if (!mountedRef.current) return;

      const status = normalizeExistenceStatus(res?.status);
      setCheckSummary({
        scopeLabel: `Repository ${key}`,
        total: 1,
        completed: 1,
        existsCount: status === 'EXISTS' ? 1 : 0,
        flaggedCount: status === 'FLAGGED' ? 1 : 0,
        deletedCount: status === 'DELETED' ? 1 : 0,
        unverifiedCount: status === 'UNVERIFIED' ? 1 : 0,
        cascadedReposTotal: 0,
        stopped: false,
        items: [{ target: key, status, message: res?.message }],
      });

      notify({
        tone:
          status === 'EXISTS'
            ? 'success'
            : status === 'DELETED' || status === 'FLAGGED'
              ? 'error'
              : 'info',
        title: `Kiểm tra Repo "${key}"`,
        description: res?.message || `Trạng thái: ${status}`,
      });
      onRefresh();
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      if (!mountedRef.current) return;
      const msg =
        err instanceof ApiClientError
          ? err.message
          : `Không thể kiểm tra trạng thái tồn tại của "${key}".`;
      setActionError(msg);
      notify({ tone: 'error', title: `Kiểm tra Repo lỗi (${key})`, description: msg });
    } finally {
      if (mountedRef.current) setCheckingRepoKey(null);
    }
  };

  const handleCheckBatchRepos = async (
    targetRepos: RepositoryEntity[],
    selectedOrgFilter: string,
    scopeLabel: string
  ) => {
    const targets = targetRepos
      .map((repo) => resolveRepositoryIdentity(repo, selectedOrgFilter))
      .filter((item) => Boolean(item.rowOrg && item.rowRepoName));

    if (targets.length === 0) return;

    stopCheckRef.current = false;
    setStoppingCheck(false);
    setCheckingBatch(true);
    setActionError(null);
    setCheckSummary({
      scopeLabel,
      total: targets.length,
      completed: 0,
      existsCount: 0,
      flaggedCount: 0,
      deletedCount: 0,
      unverifiedCount: 0,
      cascadedReposTotal: 0,
      stopped: false,
      currentTarget: targets[0].slug,
      items: [],
    });

    let existsCount = 0;
    let flaggedCount = 0;
    let deletedCount = 0;
    let unverifiedCount = 0;
    let stoppedEarly = false;
    let authFailed = false;

    try {
      for (const item of targets) {
        if (stopCheckRef.current || !mountedRef.current) {
          stoppedEarly = true;
          break;
        }
        const key = `${item.rowOrg}/${item.rowRepoName}`;
        setCheckingRepoKey(key);
        setCheckSummary((prev) => (prev ? { ...prev, currentTarget: key } : prev));

        try {
          const res = await executeApi(
            v1.checkRepositoryExistence({
              org: encodeURIComponent(item.rowOrg),
              repo: encodeURIComponent(item.rowRepoName),
            })
          );
          if (!mountedRef.current) return;
          const status = normalizeExistenceStatus(res?.status);
          if (status === 'EXISTS') existsCount += 1;
          else if (status === 'FLAGGED') flaggedCount += 1;
          else if (status === 'DELETED') deletedCount += 1;
          else unverifiedCount += 1;

          setCheckSummary((prev) =>
            appendBannerItem(prev, { target: key, status, message: res?.message })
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
              : `Lỗi khi kiểm tra repository "${key}".`;
          setCheckSummary((prev) =>
            appendBannerItem(prev, { target: key, status: 'UNVERIFIED', message: msg })
          );
        }
      }
    } finally {
      if (mountedRef.current) {
        setCheckingBatch(false);
        setStoppingCheck(false);
        setCheckingRepoKey(null);
        setCheckSummary((prev) =>
          prev ? { ...prev, stopped: stoppedEarly, currentTarget: undefined } : prev
        );
      }
    }

    if (authFailed || !mountedRef.current) return;
    onRefresh();

    notify({
      tone: deletedCount > 0 || flaggedCount > 0 ? 'info' : 'success',
      title: stoppedEarly
        ? `Đã dừng kiểm tra (${existsCount + flaggedCount + deletedCount + unverifiedCount}/${targets.length})`
        : `Hoàn tất kiểm tra ${targets.length} Repository`,
      description: `Còn tồn tại: ${existsCount} · Bị gắn cờ: ${flaggedCount} · Đã bị xoá: ${deletedCount} · Không thể xác minh: ${unverifiedCount}.`,
    });
  };

  return {
    checkingBatch,
    stoppingCheck,
    checkingRepoKey,
    checkSummary,
    setCheckSummary,
    handleStopRepoCheck,
    handleCheckSingleRepo,
    handleCheckBatchRepos,
  };
}
