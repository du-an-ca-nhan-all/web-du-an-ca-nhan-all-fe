import { useEffect, useRef, useState } from 'react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import type { SyncSummaryState } from './types';
import {
  appendSyncSummaryItem,
  buildBatchPullOutcome,
  createInitialSyncSummary,
  isAdminMember,
  isAuthApiError,
  sortOrgMembers,
  toSyncSuccessItem,
} from './utils';

interface UseOrgPullSyncParams {
  onRefreshOrganizations: () => void;
  onAuthFailure: (message: string) => void;
  setActionError: (message: string | null) => void;
}

export function useOrgPullSync({
  onRefreshOrganizations,
  onAuthFailure,
  setActionError,
}: UseOrgPullSyncParams) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [pullTokenId, setPullTokenId] = useState('');
  const [pullingAll, setPullingAll] = useState(false);
  const [stoppingPull, setStoppingPull] = useState(false);
  const [pullingOrgSlug, setPullingOrgSlug] = useState<string | null>(null);
  const [syncSummary, setSyncSummary] = useState<SyncSummaryState | null>(null);

  const stopPullRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopPullRef.current = true;
    };
  }, []);

  const handleStopBatchPull = () => {
    stopPullRef.current = true;
    setStoppingPull(true);
  };

  const handlePullBatchOrgs = async (targetSlugs: string[], scopeLabel: string) => {
    const slugs = Array.from(new Set(targetSlugs.map((s) => s.trim()).filter(Boolean)));
    if (slugs.length === 0) return;

    stopPullRef.current = false;
    setStoppingPull(false);
    setPullingAll(true);
    setActionError(null);
    setSyncSummary(createInitialSyncSummary(scopeLabel, slugs));

    let okCount = 0;
    let errCount = 0;
    let totalAdmins = 0;
    let stoppedEarly = false;
    let authFailed = false;

    try {
      for (let i = 0; i < slugs.length; i++) {
        if (stopPullRef.current || !mountedRef.current) {
          stoppedEarly = true;
          break;
        }

        const orgSlug = slugs[i];
        setPullingOrgSlug(orgSlug);
        setSyncSummary((prev) => (prev ? { ...prev, currentOrg: orgSlug } : prev));

        try {
          const res = await executeApi(
            v1.pullOrgAccounts({
              org: encodeURIComponent(orgSlug),
              tokenId: pullTokenId || undefined,
            }),
            serverConfig.useProxy
          );
          if (!mountedRef.current) return;
          okCount += 1;
          const members = sortOrgMembers(res?.ownerAccountUsernames);
          totalAdmins += members.filter(isAdminMember).length;

          setSyncSummary((prev) =>
            appendSyncSummaryItem(prev, toSyncSuccessItem(orgSlug, res))
          );
        } catch (err) {
          if (isAuthApiError(err)) {
            authFailed = true;
            onAuthFailure(err.message);
            return;
          }
          if (!mountedRef.current) return;
          errCount += 1;
          const msg =
            err instanceof ApiClientError
              ? err.message
              : `Không thể pull danh sách thành viên của "${orgSlug}".`;
          setSyncSummary((prev) =>
            appendSyncSummaryItem(prev, { org: orgSlug, status: 'error', message: msg })
          );
        }
      }
    } finally {
      if (mountedRef.current) {
        setPullingAll(false);
        setStoppingPull(false);
        setPullingOrgSlug(null);
        setSyncSummary((prev) =>
          prev ? { ...prev, stopped: stoppedEarly, currentOrg: undefined } : prev
        );
      }
    }

    if (authFailed || !mountedRef.current) return;
    if (okCount > 0) {
      onRefreshOrganizations();
    }

    const outcome = buildBatchPullOutcome({
      okCount,
      errCount,
      totalAdmins,
      totalSlugs: slugs.length,
      stoppedEarly,
    });
    if (outcome.actionError) {
      setActionError(outcome.actionError);
    }
    notify({
      tone: outcome.tone,
      title: outcome.title,
      description: outcome.description,
    });
  };

  const handlePullSingleOrg = async (orgSlug: string) => {
    if (!orgSlug) return;
    setPullingOrgSlug(orgSlug);
    setActionError(null);
    try {
      const res = await executeApi(
        v1.pullOrgAccounts({
          org: encodeURIComponent(orgSlug),
          tokenId: pullTokenId || undefined,
        }),
        serverConfig.useProxy
      );
      if (!mountedRef.current) return;
      setSyncSummary({
        scopeLabel: `Organization ${orgSlug}`,
        total: 1,
        completed: 1,
        success: 1,
        failed: 0,
        stopped: false,
        items: [toSyncSuccessItem(orgSlug, res)],
      });
      const members = sortOrgMembers(res?.ownerAccountUsernames);
      const adminCount = members.filter(isAdminMember).length;
      notify({
        tone: 'success',
        title: `Đã pull thành viên (${orgSlug})`,
        description:
          res?.message || `Tìm thấy ${members.length} thành viên (${adminCount} admin).`,
      });
      onRefreshOrganizations();
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      if (!mountedRef.current) return;
      const msg =
        err instanceof ApiClientError
          ? err.message
          : `Không thể pull danh sách thành viên của "${orgSlug}".`;
      setActionError(msg);
      notify({ tone: 'error', title: `Pull thành viên lỗi (${orgSlug})`, description: msg });
    } finally {
      if (mountedRef.current) {
        setPullingOrgSlug(null);
      }
    }
  };

  return {
    pullTokenId,
    setPullTokenId,
    pullingAll,
    stoppingPull,
    pullingOrgSlug,
    syncSummary,
    setSyncSummary,
    handleStopBatchPull,
    handlePullBatchOrgs,
    handlePullSingleOrg,
  };
}
