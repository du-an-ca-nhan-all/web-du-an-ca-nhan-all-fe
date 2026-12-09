import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import type { SyncSummaryItem, SyncSummaryState } from '../organizations/types';
import {
  appendSyncSummaryItem,
  buildBatchPullOutcome,
  createInitialSyncSummary,
  isAdminMember,
  isAuthApiError,
  sortOrgMembers,
  toSyncSuccessItem,
} from '../organizations/utils';

interface UseImportOrgsMemberPullParams {
  tokenId: string;
  tokenLabel: string;
  onMembersPulled?: () => void;
  onAuthFailure: (message: string) => void;
}

export function useImportOrgsMemberPull({
  tokenId,
  tokenLabel,
  onMembersPulled,
  onAuthFailure,
}: UseImportOrgsMemberPullParams) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [pullingAll, setPullingAll] = useState(false);
  const [stoppingPull, setStoppingPull] = useState(false);
  const [pullingOrgSlug, setPullingOrgSlug] = useState<string | null>(null);
  const [pullSummary, setPullSummary] = useState<SyncSummaryState | null>(null);
  const [pullResultsByOrg, setPullResultsByOrg] = useState<Record<string, SyncSummaryItem>>({});
  const [pullError, setPullError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  const stopPullRef = useRef(false);
  const runIdRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopPullRef.current = true;
    };
  }, []);

  useEffect(() => {
    runIdRef.current += 1;
    stopPullRef.current = true;
    setPullingAll(false);
    setStoppingPull(false);
    setPullingOrgSlug(null);
    setPullSummary(null);
    setPullResultsByOrg({});
    setPullError(null);
  }, [tokenId]);

  const handleStopBatchPull = useCallback(() => {
    stopPullRef.current = true;
    setStoppingPull(true);
  }, []);

  const handlePullBatchOrgs = useCallback(
    async (targetSlugs: string[], scopeLabel: string) => {
      if (!tokenId) return;
      const slugs = Array.from(new Set(targetSlugs.map((s) => s.trim()).filter(Boolean)));
      if (slugs.length === 0) return;

      const runId = ++runIdRef.current;
      stopPullRef.current = false;
      setStoppingPull(false);
      setPullingAll(true);
      setPullError(null);
      setPullSummary(createInitialSyncSummary(`${scopeLabel} (${tokenLabel})`, slugs));

      let okCount = 0;
      let errCount = 0;
      let totalAdmins = 0;
      let stoppedEarly = false;
      let authFailed = false;

      try {
        for (let i = 0; i < slugs.length; i++) {
          if (stopPullRef.current || !mountedRef.current || runIdRef.current !== runId) {
            stoppedEarly = true;
            break;
          }

          const orgSlug = slugs[i];
          setPullingOrgSlug(orgSlug);
          setPullSummary((prev) => (prev ? { ...prev, currentOrg: orgSlug } : prev));

          try {
            const res = await executeApi(
              v1.pullOrgAccounts({
                org: encodeURIComponent(orgSlug),
                tokenId,
              }),
              serverConfig.useProxy
            );
            if (!mountedRef.current || runIdRef.current !== runId) return;
            okCount += 1;
            const members = sortOrgMembers(res?.ownerAccountUsernames);
            totalAdmins += members.filter(isAdminMember).length;

            const successItem = toSyncSuccessItem(orgSlug, res);
            setPullResultsByOrg((prev) => ({ ...prev, [orgSlug]: successItem }));
            setPullSummary((prev) => appendSyncSummaryItem(prev, successItem));
          } catch (err) {
            if (isAuthApiError(err)) {
              authFailed = true;
              onAuthFailure(err.message);
              return;
            }
            if (!mountedRef.current || runIdRef.current !== runId) return;
            errCount += 1;
            const msg =
              err instanceof ApiClientError
                ? err.message
                : `Không thể pull danh sách thành viên của "${orgSlug}".`;
            const errorItem: SyncSummaryItem = { org: orgSlug, status: 'error', message: msg };
            setPullResultsByOrg((prev) => ({ ...prev, [orgSlug]: errorItem }));
            setPullSummary((prev) => appendSyncSummaryItem(prev, errorItem));
          }
        }
      } finally {
        if (mountedRef.current && runIdRef.current === runId) {
          setPullingAll(false);
          setStoppingPull(false);
          setPullingOrgSlug(null);
          setPullSummary((prev) =>
            prev ? { ...prev, stopped: stoppedEarly, currentOrg: undefined } : prev
          );
        }
      }

      if (authFailed || !mountedRef.current || runIdRef.current !== runId) return;
      if (okCount > 0) {
        onMembersPulled?.();
      }

      const outcome = buildBatchPullOutcome({
        okCount,
        errCount,
        totalAdmins,
        totalSlugs: slugs.length,
        stoppedEarly,
      });
      if (outcome.actionError) {
        setPullError(outcome.actionError);
      }
      notify({
        tone: outcome.tone,
        title: outcome.title,
        description: outcome.description,
      });
    },
    [tokenId, tokenLabel, v1, serverConfig.useProxy, onMembersPulled, onAuthFailure, notify]
  );

  const handlePullSingleOrg = useCallback(
    async (orgSlug: string) => {
      const normalized = orgSlug.trim();
      if (!tokenId || !normalized) return;

      const runId = ++runIdRef.current;
      setPullingOrgSlug(normalized);
      setPullError(null);
      try {
        const res = await executeApi(
          v1.pullOrgAccounts({
            org: encodeURIComponent(normalized),
            tokenId,
          }),
          serverConfig.useProxy
        );
        if (!mountedRef.current || runIdRef.current !== runId) return;

        const successItem = toSyncSuccessItem(normalized, res);
        setPullResultsByOrg((prev) => ({ ...prev, [normalized]: successItem }));
        setPullSummary({
          scopeLabel: `Organization ${normalized} (${tokenLabel})`,
          total: 1,
          completed: 1,
          success: 1,
          failed: 0,
          stopped: false,
          items: [successItem],
        });

        const members = sortOrgMembers(res?.ownerAccountUsernames);
        const adminCount = members.filter(isAdminMember).length;
        notify({
          tone: 'success',
          title: `Đã pull thành viên (${normalized})`,
          description:
            res?.message || `Tìm thấy ${members.length} thành viên (${adminCount} admin).`,
        });
        onMembersPulled?.();
      } catch (err) {
        if (isAuthApiError(err)) {
          onAuthFailure(err.message);
          return;
        }
        if (!mountedRef.current || runIdRef.current !== runId) return;
        const msg =
          err instanceof ApiClientError
            ? err.message
            : `Không thể pull danh sách thành viên của "${normalized}".`;
        const errorItem: SyncSummaryItem = { org: normalized, status: 'error', message: msg };
        setPullResultsByOrg((prev) => ({ ...prev, [normalized]: errorItem }));
        setPullError(msg);
        notify({ tone: 'error', title: `Pull thành viên lỗi (${normalized})`, description: msg });
      } finally {
        if (mountedRef.current && runIdRef.current === runId) {
          setPullingOrgSlug(null);
        }
      }
    },
    [tokenId, tokenLabel, v1, serverConfig.useProxy, onMembersPulled, onAuthFailure, notify]
  );

  return {
    pullingAll,
    stoppingPull,
    pullingOrgSlug,
    pullSummary,
    setPullSummary,
    pullResultsByOrg,
    pullError,
    handleStopBatchPull,
    handlePullBatchOrgs,
    handlePullSingleOrg,
  };
}
