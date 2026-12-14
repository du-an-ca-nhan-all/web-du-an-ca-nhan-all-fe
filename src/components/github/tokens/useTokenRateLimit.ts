import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ApiClientError,
  executeApi,
  fetchGitHubTokenRateLimit,
  useBackendClient,
  type GitHubTokenRateLimitResponse,
  type GitHubTokenResponse,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { formatDurationSeconds } from '../../../utils/format';
import { isAuthApiError } from '../../../utils/github';
import type { BatchStatusProgress } from './useTokenStatusCheck';

interface UseTokenRateLimitOptions {
  onAuthFailure: (message: string) => void;
}

export function getRemainingSeconds(
  resetEpochSeconds?: number,
  fallbackSeconds?: number
): number {
  if (typeof resetEpochSeconds === 'number' && Number.isFinite(resetEpochSeconds)) {
    return Math.max(0, Math.round(resetEpochSeconds - Date.now() / 1000));
  }
  return Math.max(0, fallbackSeconds ?? 0);
}

export function useTokenRateLimit({ onAuthFailure }: UseTokenRateLimitOptions) {
  const { serverConfig } = useAuth();
  const { http } = useBackendClient();
  const { notify } = useToast();

  const [checkingRateLimitId, setCheckingRateLimitId] = useState<string | null>(null);
  const [batchRateLimitProgress, setBatchRateLimitProgress] =
    useState<BatchStatusProgress | null>(null);
  const [rateLimitResults, setRateLimitResults] = useState<
    Record<string, GitHubTokenRateLimitResponse>
  >({});
  const [rateLimitError, setRateLimitError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const dismissRateLimitResult = useCallback((tokenId: string) => {
    setRateLimitResults((prev) => {
      if (!(tokenId in prev)) return prev;
      const next = { ...prev };
      delete next[tokenId];
      return next;
    });
  }, []);

  const handleCheckRateLimit = useCallback(
    async (item: GitHubTokenResponse) => {
      if (!item.id) return;
      setCheckingRateLimitId(item.id);
      setRateLimitError(null);

      try {
        const res = await executeApi(
          fetchGitHubTokenRateLimit(http, item.id),
          serverConfig.useProxy
        );
        if (!mountedRef.current) return;

        setRateLimitResults((prev) => ({ ...prev, [item.id!]: res }));

        const label = res.accountUsername
          ? `@${res.accountUsername}`
          : item.accountUsername
            ? `@${item.accountUsername}`
            : item.tokenPreview || item.id;

        if (res.ok && res.core) {
          const resetSec = getRemainingSeconds(
            res.core.resetEpochSeconds,
            res.core.secondsUntilReset
          );
          const exhausted = res.core.remaining <= 0;
          notify({
            tone: exhausted ? 'error' : res.core.remaining < 500 ? 'info' : 'success',
            title: `${label} · Còn ${res.core.remaining.toLocaleString('vi-VN')}/${res.core.limit.toLocaleString('vi-VN')} lượt/giờ`,
            description:
              resetSec > 0
                ? `Đã dùng ${res.core.used.toLocaleString('vi-VN')} · Reset sau ${formatDurationSeconds(resetSec)}`
                : `Đã dùng ${res.core.used.toLocaleString('vi-VN')}`,
          });
        } else {
          notify({
            tone: 'error',
            title: `${label} · Không kiểm tra được lượt gọi`,
            description: res.message || undefined,
          });
        }
      } catch (err) {
        if (!mountedRef.current) return;
        if (isAuthApiError(err)) {
          onAuthFailure(err.message);
          return;
        }
        setRateLimitError(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể kiểm tra số lượt gọi GitHub API cho token này.'
        );
      } finally {
        if (mountedRef.current) setCheckingRateLimitId(null);
      }
    },
    [http, serverConfig.useProxy, notify, onAuthFailure]
  );

  const handleCheckAllRateLimits = useCallback(
    async (targets: GitHubTokenResponse[]) => {
      const validTargets = targets.filter((t) => Boolean(t.id));
      if (validTargets.length === 0) return;

      setRateLimitError(null);
      setBatchRateLimitProgress({ current: 0, total: validTargets.length });

      let totalRemaining = 0;
      let totalLimit = 0;
      let lowOrExhaustedCount = 0;
      let errorCount = 0;

      for (let idx = 0; idx < validTargets.length; idx += 1) {
        if (!mountedRef.current) return;
        const item = validTargets[idx];
        const tokenId = item.id!;
        setCheckingRateLimitId(tokenId);
        setBatchRateLimitProgress({ current: idx + 1, total: validTargets.length });

        try {
          const res = await executeApi(
            fetchGitHubTokenRateLimit(http, tokenId),
            serverConfig.useProxy
          );
          if (!mountedRef.current) return;

          setRateLimitResults((prev) => ({ ...prev, [tokenId]: res }));

          if (res.ok && res.core) {
            totalRemaining += res.core.remaining;
            totalLimit += res.core.limit;
            if (res.core.remaining <= 500) lowOrExhaustedCount += 1;
          } else {
            errorCount += 1;
          }
        } catch (err) {
          if (!mountedRef.current) return;
          if (isAuthApiError(err)) {
            setCheckingRateLimitId(null);
            setBatchRateLimitProgress(null);
            onAuthFailure(err.message);
            return;
          }
          errorCount += 1;
          setRateLimitResults((prev) => ({
            ...prev,
            [tokenId]: {
              id: tokenId,
              accountUsername: item.accountUsername,
              tokenPreview: item.tokenPreview,
              ok: false,
              message:
                err instanceof ApiClientError
                  ? err.message
                  : 'Lỗi khi gọi API kiểm tra hạn mức.',
            },
          }));
        }
      }

      if (!mountedRef.current) return;
      setCheckingRateLimitId(null);
      setBatchRateLimitProgress(null);

      const summaryParts = [
        totalLimit > 0
          ? `Tổng Core còn: ${totalRemaining.toLocaleString('vi-VN')}/${totalLimit.toLocaleString('vi-VN')} lượt/giờ`
          : null,
        lowOrExhaustedCount > 0 ? `Sắp hết/hết: ${lowOrExhaustedCount}` : null,
        errorCount > 0 ? `Lỗi: ${errorCount}` : null,
      ].filter(Boolean);

      notify({
        tone: errorCount === 0 && lowOrExhaustedCount === 0 ? 'success' : 'info',
        title: `Đã kiểm tra lượt gọi cho ${validTargets.length} token`,
        description: summaryParts.join(' · ') || undefined,
      });
    },
    [http, serverConfig.useProxy, notify, onAuthFailure]
  );

  return {
    checkingRateLimitId,
    batchRateLimitProgress,
    checkingAllRateLimits: batchRateLimitProgress !== null,
    rateLimitResults,
    rateLimitError,
    handleCheckRateLimit,
    handleCheckAllRateLimits,
    dismissRateLimitResult,
  };
}
