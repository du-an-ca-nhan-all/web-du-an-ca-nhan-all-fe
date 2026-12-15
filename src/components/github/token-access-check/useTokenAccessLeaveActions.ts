import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import {
  ApiClientError,
  executeApi,
  leaveGitHubTokenOrganization,
  useBackendClient,
  type GitHubTokenResponse,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { runSequentialBatch } from './batchRunner';
import {
  buildLeftOrgResult,
  formatLeaveOrgDescription,
} from './orgActionUtils';
import type {
  BatchProgress,
  NormalizedOrgTarget,
  OrgResultsMap,
  RepoResultsMap,
} from './types';
import { buildFailedOrgResult, isAuthApiError } from './utils';

interface UseTokenAccessLeaveActionsParams {
  token: GitHubTokenResponse | null;
  tokenId: string;
  joinedOrgs: NormalizedOrgTarget[];
  stopRef: MutableRefObject<boolean>;
  mountedRef: MutableRefObject<boolean>;
  activeTokenIdRef: MutableRefObject<string>;
  orgResultsRef: MutableRefObject<OrgResultsMap>;
  repoResultsRef: MutableRefObject<RepoResultsMap>;
  setOrgResults: Dispatch<SetStateAction<OrgResultsMap>>;
  setLeavingOrgKey: Dispatch<SetStateAction<string | null>>;
  setBatchProgress: Dispatch<SetStateAction<BatchProgress | null>>;
  setStopping: Dispatch<SetStateAction<boolean>>;
  setError: Dispatch<SetStateAction<string | null>>;
  syncCacheToParent: (nextOrgs: OrgResultsMap, nextRepos: RepoResultsMap) => void;
  onOrganizationsUpdated?: () => void;
  onAuthFailure: (message: string) => void;
}

export function useTokenAccessLeaveActions({
  token,
  tokenId,
  joinedOrgs,
  stopRef,
  mountedRef,
  activeTokenIdRef,
  orgResultsRef,
  repoResultsRef,
  setOrgResults,
  setLeavingOrgKey,
  setBatchProgress,
  setStopping,
  setError,
  syncCacheToParent,
  onOrganizationsUpdated,
  onAuthFailure,
}: UseTokenAccessLeaveActionsParams) {
  const { serverConfig } = useAuth();
  const { http } = useBackendClient();
  const { notify } = useToast();

  const isStillActive = (runTokenId: string) =>
    mountedRef.current && activeTokenIdRef.current === runTokenId;

  const leaveSingleOrg = async (orgSlug: string) => {
    const runTokenId = tokenId;
    if (!token || !runTokenId || !orgSlug) return;
    const key = orgSlug.toLowerCase();
    setLeavingOrgKey(key);
    setError(null);
    try {
      const leaveRes = await executeApi(
        leaveGitHubTokenOrganization(http, runTokenId, orgSlug),
        serverConfig.useProxy
      );
      if (!isStillActive(runTokenId)) return;
      const nextOrgs = {
        ...orgResultsRef.current,
        [key]: buildLeftOrgResult(orgResultsRef.current[key], orgSlug, leaveRes, token),
      };
      setOrgResults(nextOrgs);
      syncCacheToParent(nextOrgs, repoResultsRef.current);
      onOrganizationsUpdated?.();
      notify({
        tone: 'success',
        title: `Đã rời khỏi ${leaveRes.org || orgSlug}`,
        description: formatLeaveOrgDescription(leaveRes, orgSlug),
      });
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      if (!isStillActive(runTokenId)) return;
      const msg =
        err instanceof ApiClientError
          ? err.message
          : `Không thể rời khỏi org "${orgSlug}".`;
      const failedRes = buildFailedOrgResult(orgResultsRef.current[key], orgSlug, msg, true);
      const nextOrgs = { ...orgResultsRef.current, [key]: failedRes };
      setOrgResults(nextOrgs);
      syncCacheToParent(nextOrgs, repoResultsRef.current);
      notify({
        tone: 'error',
        title: `Rời Org thất bại (${orgSlug})`,
        description: msg,
      });
    } finally {
      if (isStillActive(runTokenId)) setLeavingOrgKey(null);
    }
  };

  const handleLeaveJoinedOrgs = async () => {
    if (!token) return;
    let latestOrgs = { ...orgResultsRef.current };
    let leftAny = false;
    await runSequentialBatch(
      {
        tokenId,
        stopRef,
        mountedRef,
        activeTokenIdRef,
        setBatchProgress,
        setStopping,
        setError,
        onAuthFailure,
        notify,
      },
      {
        mode: 'leave-orgs',
        targets: [...joinedOrgs],
        setActiveKey: setLeavingOrgKey,
        getItemKey: (item) => item.org.toLowerCase(),
        executeItem: async (item, key, runTokenId) => {
          const leaveRes = await executeApi(
            leaveGitHubTokenOrganization(http, runTokenId, item.org),
            serverConfig.useProxy
          );
          leftAny = true;
          latestOrgs = {
            ...latestOrgs,
            [key]: buildLeftOrgResult(latestOrgs[key], item.org, leaveRes, token),
          };
          return true;
        },
        onItemError: (item, key, err) => {
          const msg =
            err instanceof ApiClientError
              ? err.message
              : `Không thể rời khỏi org "${item.org}".`;
          latestOrgs = {
            ...latestOrgs,
            [key]: buildFailedOrgResult(latestOrgs[key], item.org, msg, true),
          };
        },
        commitProgress: () => setOrgResults(latestOrgs),
        syncFinal: () => {
          syncCacheToParent(latestOrgs, repoResultsRef.current);
          if (leftAny) onOrganizationsUpdated?.();
        },
        buildSummaryToast: (ok, issues, stoppedEarly, total) => ({
          title: stoppedEarly
            ? `Đã dừng rời Org (${ok + issues}/${total})`
            : `Hoàn tất rời ${total} Organization`,
          description: `Thành công: ${ok} · Thất bại: ${issues}`,
        }),
      }
    );
  };

  return {
    leaveSingleOrg,
    handleLeaveJoinedOrgs,
  };
}
