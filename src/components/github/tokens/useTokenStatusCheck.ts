import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ApiClientError,
  executeApi,
  GitHubTokenAccountStatusResponseAccountStatusEnum,
  useBackendClient,
  type GitHubTokenAccountStatusResponse,
  type GitHubTokenResponse,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { isAuthApiError } from '../../../utils/github';
import { getAccountStatusMeta, normalizeAccountStatus } from './tokenAccountStatus';

interface UseTokenStatusCheckOptions {
  onRefresh: () => void;
  onAuthFailure: (message: string) => void;
}

export interface BatchStatusProgress {
  current: number;
  total: number;
}

export function useTokenStatusCheck({
  onRefresh,
  onAuthFailure,
}: UseTokenStatusCheckOptions) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [checkingStatusId, setCheckingStatusId] = useState<string | null>(null);
  const [batchProgress, setBatchProgress] = useState<BatchStatusProgress | null>(null);
  const [statusCheckResults, setStatusCheckResults] = useState<
    Record<string, GitHubTokenAccountStatusResponse>
  >({});
  const [statusError, setStatusError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const dismissStatusResult = useCallback((tokenId: string) => {
    setStatusCheckResults((prev) => {
      if (!(tokenId in prev)) return prev;
      const next = { ...prev };
      delete next[tokenId];
      return next;
    });
  }, []);

  const handleCheckStatus = useCallback(
    async (item: GitHubTokenResponse) => {
      if (!item.id) return;
      setCheckingStatusId(item.id);
      setStatusError(null);

      try {
        const res = await executeApi(
          v1.checkAccountStatus({ id: encodeURIComponent(item.id) }),
          serverConfig.useProxy
        );
        if (!mountedRef.current) return;

        setStatusCheckResults((prev) => ({ ...prev, [item.id!]: res }));

        const meta = getAccountStatusMeta(res.accountStatus);
        const label = res.accountUsername
          ? `@${res.accountUsername}`
          : item.accountUsername
            ? `@${item.accountUsername}`
            : item.tokenPreview || item.id;
        const transition =
          res.previousAccountStatus &&
          normalizeAccountStatus(res.previousAccountStatus) !== meta.value
            ? `${res.previousAccountStatus} → ${meta.value}`
            : null;
        const descriptionParts = [transition, res.message].filter(Boolean);

        notify({
          tone:
            res.usable || meta.value === 'ACTIVE'
              ? 'success'
              : meta.value === 'RATE_LIMITED' || meta.value === 'UNKNOWN'
                ? 'info'
                : 'error',
          title: `${label} · ${meta.label}`,
          description: descriptionParts.join(' · ') || undefined,
        });

        onRefresh();
      } catch (err) {
        if (!mountedRef.current) return;
        if (isAuthApiError(err)) {
          onAuthFailure(err.message);
          return;
        }
        setStatusError(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể kiểm tra trạng thái tài khoản GitHub cho token này.'
        );
      } finally {
        if (mountedRef.current) setCheckingStatusId(null);
      }
    },
    [v1, serverConfig.useProxy, notify, onRefresh, onAuthFailure]
  );

  const handleCheckAllStatuses = useCallback(
    async (targets: GitHubTokenResponse[]) => {
      const validTargets = targets.filter((t) => Boolean(t.id));
      if (validTargets.length === 0) return;

      setStatusError(null);
      setBatchProgress({ current: 0, total: validTargets.length });

      let activeCount = 0;
      let issueCount = 0;
      let unknownCount = 0;

      for (let idx = 0; idx < validTargets.length; idx += 1) {
        if (!mountedRef.current) return;
        const item = validTargets[idx];
        const tokenId = item.id!;
        setCheckingStatusId(tokenId);
        setBatchProgress({ current: idx + 1, total: validTargets.length });

        try {
          const res = await executeApi(
            v1.checkAccountStatus({ id: encodeURIComponent(tokenId) }),
            serverConfig.useProxy
          );
          if (!mountedRef.current) return;

          setStatusCheckResults((prev) => ({ ...prev, [tokenId]: res }));

          const meta = getAccountStatusMeta(res.accountStatus);
          if (meta.value === 'ACTIVE') activeCount += 1;
          else if (meta.isProblem) issueCount += 1;
          else unknownCount += 1;
        } catch (err) {
          if (!mountedRef.current) return;
          if (isAuthApiError(err)) {
            setCheckingStatusId(null);
            setBatchProgress(null);
            onAuthFailure(err.message);
            return;
          }
          issueCount += 1;
          setStatusCheckResults((prev) => ({
            ...prev,
            [tokenId]: {
              id: tokenId,
              accountUsername: item.accountUsername,
              tokenPreview: item.tokenPreview,
              accountStatus: GitHubTokenAccountStatusResponseAccountStatusEnum.ERROR,
              usable: false,
              message:
                err instanceof ApiClientError
                  ? err.message
                  : 'Lỗi khi gọi API kiểm tra trạng thái.',
            },
          }));
        }
      }

      if (!mountedRef.current) return;
      setCheckingStatusId(null);
      setBatchProgress(null);

      const summaryParts = [
        `Hoạt động: ${activeCount}`,
        `Có vấn đề: ${issueCount}`,
        unknownCount > 0 ? `Chưa xác định: ${unknownCount}` : null,
      ].filter(Boolean);

      notify({
        tone: issueCount === 0 ? 'success' : 'info',
        title: `Đã kiểm tra trạng thái ${validTargets.length} token`,
        description: summaryParts.join(' · '),
      });

      onRefresh();
    },
    [v1, serverConfig.useProxy, notify, onRefresh, onAuthFailure]
  );

  return {
    checkingStatusId,
    batchStatusProgress: batchProgress,
    checkingAllStatuses: batchProgress !== null,
    statusCheckResults,
    statusError,
    handleCheckStatus,
    handleCheckAllStatuses,
    dismissStatusResult,
  };
}
