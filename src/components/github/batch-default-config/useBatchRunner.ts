import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GitHubRepoDefaultConfigRequest,
  type GitHubRepoDefaultConfigResponse,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { buildDomainHref, isAuthApiError } from '../../../utils/github';
import type { BatchItemResult, BatchTargetRepo } from './types';

interface UseBatchRunnerOptions {
  onProgressOrDone: () => void;
  onAuthFailure: (message: string) => void;
}

export function useBatchRunner({ onProgressOrDone, onAuthFailure }: UseBatchRunnerOptions) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [results, setResults] = useState<Record<string, BatchItemResult>>({});
  const [running, setRunning] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [hasFinishedRun, setHasFinishedRun] = useState(false);

  const stopRequestedRef = useRef(false);
  const mountedRef = useRef(true);
  const delayTimerRef = useRef<number | null>(null);
  const delayResolveRef = useRef<(() => void) | null>(null);

  const cancelDelay = useCallback(() => {
    if (delayTimerRef.current !== null) {
      window.clearTimeout(delayTimerRef.current);
      delayTimerRef.current = null;
    }
    if (delayResolveRef.current) {
      const resolve = delayResolveRef.current;
      delayResolveRef.current = null;
      resolve();
    }
  }, []);

  const waitWithCancel = useCallback(
    (ms: number) =>
      new Promise<void>((resolve) => {
        cancelDelay();
        delayResolveRef.current = resolve;
        delayTimerRef.current = window.setTimeout(() => {
          delayTimerRef.current = null;
          delayResolveRef.current = null;
          resolve();
        }, ms);
      }),
    [cancelDelay]
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopRequestedRef.current = true;
      cancelDelay();
    };
  }, [cancelDelay]);

  const resetRunner = useCallback(() => {
    cancelDelay();
    stopRequestedRef.current = false;
    setResults({});
    setRunning(false);
    setStopping(false);
    setHasFinishedRun(false);
  }, [cancelDelay]);

  const executeBatch = useCallback(
    async (
      queue: BatchTargetRepo[],
      payload: GitHubRepoDefaultConfigRequest,
      delayMs: number
    ) => {
      stopRequestedRef.current = false;
      setRunning(true);
      setStopping(false);
      setHasFinishedRun(false);

      // Initialize queued items to pending while preserving earlier successes when retrying
      setResults((prev) => {
        const next: Record<string, BatchItemResult> = { ...prev };
        for (const item of queue) {
          next[item.key] = { status: 'pending' };
        }
        return next;
      });

      let localSuccess = 0;
      let localError = 0;
      let abortedByStop = false;

      for (let i = 0; i < queue.length; i++) {
        const item = queue[i];
        if (stopRequestedRef.current || !mountedRef.current) {
          abortedByStop = true;
          if (mountedRef.current) {
            setResults((prev) => {
              const next = { ...prev };
              for (let j = i; j < queue.length; j++) {
                next[queue[j].key] = { status: 'skipped', message: 'Đã dừng bởi người dùng' };
              }
              return next;
            });
          }
          break;
        }

        setResults((prev) => ({ ...prev, [item.key]: { status: 'running' } }));

        try {
          const res: GitHubRepoDefaultConfigResponse = await executeApi(
            v1.configureDefaultRepo(
              { org: encodeURIComponent(item.org), repo: encodeURIComponent(item.repoName) },
              payload
            ),
            serverConfig.useProxy
          );
          localSuccess += 1;
          if (mountedRef.current) {
            setResults((prev) => ({
              ...prev,
              [item.key]: {
                status: 'success',
                domainUrl: buildDomainHref(res.domainUrl) ?? buildDomainHref(res.cname) ?? undefined,
                cname: res.cname,
                message: res.message || 'Cấu hình thành công',
              },
            }));
          }
        } catch (err) {
          if (isAuthApiError(err)) {
            if (mountedRef.current) {
              setRunning(false);
              setStopping(false);
            }
            onAuthFailure(err.message);
            return;
          }
          localError += 1;
          if (mountedRef.current) {
            setResults((prev) => ({
              ...prev,
              [item.key]: {
                status: 'error',
                message:
                  err instanceof ApiClientError
                    ? err.message
                    : 'Lỗi không xác định khi chạy default-config.',
              },
            }));
          }
        }

        if (i < queue.length - 1 && delayMs > 0 && !stopRequestedRef.current && mountedRef.current) {
          await waitWithCancel(delayMs);
        }
      }

      if (!mountedRef.current) return;
      setRunning(false);
      setStopping(false);
      setHasFinishedRun(true);
      if (localSuccess > 0) onProgressOrDone();

      notify({
        tone: localError === 0 && !abortedByStop ? 'success' : localSuccess > 0 ? 'info' : 'error',
        title: abortedByStop
          ? 'Đã dừng cấu hình hàng loạt'
          : 'Hoàn tất cấu hình Default Config hàng loạt',
        description: `Thành công: ${localSuccess} · Lỗi: ${localError}${
          abortedByStop ? ' · Đã dừng giữa chừng' : ''
        }`,
      });
    },
    [notify, onAuthFailure, onProgressOrDone, serverConfig.useProxy, v1, waitWithCancel]
  );

  const handleStop = useCallback(() => {
    stopRequestedRef.current = true;
    setStopping(true);
    cancelDelay();
  }, [cancelDelay]);

  return {
    results,
    running,
    stopping,
    hasFinishedRun,
    resetRunner,
    executeBatch,
    handleStop,
  };
}
