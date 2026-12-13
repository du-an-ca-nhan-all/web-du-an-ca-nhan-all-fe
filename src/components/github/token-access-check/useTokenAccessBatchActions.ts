import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GitHubTokenResponse,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { runSequentialBatch } from './batchRunner';
import type {
  BatchProgress,
  NormalizedOrgTarget,
  NormalizedRepoTarget,
  OrgResultsMap,
  RepoResultsMap,
} from './types';
import {
  buildFailedOrgResult,
  buildFailedRepoResult,
  buildGrantedOrgResult,
  hasOrgAdminAccess,
} from './utils';

interface UseTokenAccessBatchActionsParams {
  token: GitHubTokenResponse | null;
  tokenId: string;
  normalizedOrgs: NormalizedOrgTarget[];
  missingAccessOrgs: NormalizedOrgTarget[];
  scopedRepos: NormalizedRepoTarget[];
  stopRef: MutableRefObject<boolean>;
  mountedRef: MutableRefObject<boolean>;
  activeTokenIdRef: MutableRefObject<string>;
  orgResultsRef: MutableRefObject<OrgResultsMap>;
  repoResultsRef: MutableRefObject<RepoResultsMap>;
  setOrgResults: Dispatch<SetStateAction<OrgResultsMap>>;
  setRepoResults: Dispatch<SetStateAction<RepoResultsMap>>;
  setCheckingOrgKey: Dispatch<SetStateAction<string | null>>;
  setCheckingRepoKey: Dispatch<SetStateAction<string | null>>;
  setGrantingOrgKey: Dispatch<SetStateAction<string | null>>;
  setBatchProgress: Dispatch<SetStateAction<BatchProgress | null>>;
  setStopping: Dispatch<SetStateAction<boolean>>;
  setError: Dispatch<SetStateAction<string | null>>;
  syncCacheToParent: (nextOrgs: OrgResultsMap, nextRepos: RepoResultsMap) => void;
  onOrganizationsUpdated?: () => void;
  onAuthFailure: (message: string) => void;
}

export function useTokenAccessBatchActions({
  token,
  tokenId,
  normalizedOrgs,
  missingAccessOrgs,
  scopedRepos,
  stopRef,
  mountedRef,
  activeTokenIdRef,
  orgResultsRef,
  repoResultsRef,
  setOrgResults,
  setRepoResults,
  setCheckingOrgKey,
  setCheckingRepoKey,
  setGrantingOrgKey,
  setBatchProgress,
  setStopping,
  setError,
  syncCacheToParent,
  onOrganizationsUpdated,
  onAuthFailure,
}: UseTokenAccessBatchActionsParams) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const runnerEnv = {
    tokenId,
    stopRef,
    mountedRef,
    activeTokenIdRef,
    setBatchProgress,
    setStopping,
    setError,
    onAuthFailure,
    notify,
  };

  const handleGrantMissingOrgs = async () => {
    if (!token) return;
    let latestOrgs = { ...orgResultsRef.current };
    let grantedAny = false;
    await runSequentialBatch(runnerEnv, {
      mode: 'grant-orgs',
      targets: [...missingAccessOrgs],
      setActiveKey: setGrantingOrgKey,
      getItemKey: (item) => item.org.toLowerCase(),
      executeItem: async (item, key, runTokenId) => {
        const joinRes = await executeApi(
          v1.autoJoinOrganization({
            id: encodeURIComponent(runTokenId),
            org: encodeURIComponent(item.org),
          }),
          serverConfig.useProxy
        );
        grantedAny = true;
        const grantedRes = buildGrantedOrgResult(latestOrgs[key], item.org, joinRes, token);
        latestOrgs = {
          ...latestOrgs,
          [key]: grantedRes,
        };
        return hasOrgAdminAccess(grantedRes);
      },
      onItemError: (item, key, err) => {
        const msg =
          err instanceof ApiClientError
            ? err.message
            : `Không thể tự động cấp quyền vào org "${item.org}".`;
        latestOrgs = {
          ...latestOrgs,
          [key]: buildFailedOrgResult(latestOrgs[key], item.org, msg, true),
        };
      },
      commitProgress: () => setOrgResults(latestOrgs),
      syncFinal: () => {
        syncCacheToParent(latestOrgs, repoResultsRef.current);
        if (grantedAny) onOrganizationsUpdated?.();
      },
      buildSummaryToast: (ok, issues, stoppedEarly, total) => ({
        title: stoppedEarly
          ? `Đã dừng cấp quyền Org (${ok + issues}/${total})`
          : `Hoàn tất cấp quyền ${total} Organization`,
        description: `Thành công: ${ok} · Thất bại: ${issues}`,
      }),
    });
  };

  const handleCheckAllOrgs = async () => {
    let latestOrgs = { ...orgResultsRef.current };
    await runSequentialBatch(runnerEnv, {
      mode: 'organizations',
      targets: [...normalizedOrgs],
      setActiveKey: setCheckingOrgKey,
      getItemKey: (item) => item.org.toLowerCase(),
      executeItem: async (item, key, runTokenId) => {
        const res = await executeApi(
          v1.checkTokenOrgAccess({
            id: encodeURIComponent(runTokenId),
            org: encodeURIComponent(item.org),
          }),
          serverConfig.useProxy
        );
        latestOrgs = { ...latestOrgs, [key]: res };
        return hasOrgAdminAccess(res);
      },
      onItemError: (item, key, err) => {
        const msg = err instanceof ApiClientError ? err.message : 'Lỗi khi kiểm tra org.';
        latestOrgs = {
          ...latestOrgs,
          [key]: buildFailedOrgResult(undefined, item.org, msg),
        };
      },
      commitProgress: () => setOrgResults(latestOrgs),
      syncFinal: () => syncCacheToParent(latestOrgs, repoResultsRef.current),
      buildSummaryToast: (ok, issues, stoppedEarly, total) => ({
        title: stoppedEarly
          ? `Đã dừng kiểm tra Org (${ok + issues}/${total})`
          : `Hoàn tất kiểm tra ${total} Organization`,
        description: `Đủ quyền Admin: ${ok} · Thiếu quyền Admin/Lỗi: ${issues}`,
      }),
    });
  };

  const handleCheckAllRepos = async () => {
    let latestRepos = { ...repoResultsRef.current };
    await runSequentialBatch(runnerEnv, {
      mode: 'repositories',
      targets: [...scopedRepos],
      setActiveKey: setCheckingRepoKey,
      getItemKey: (item) => item.key,
      executeItem: async (item, key, runTokenId) => {
        const res = await executeApi(
          v1.checkTokenRepoAccess({
            id: encodeURIComponent(runTokenId),
            org: encodeURIComponent(item.org),
            repo: encodeURIComponent(item.repoName),
          }),
          serverConfig.useProxy
        );
        latestRepos = { ...latestRepos, [key]: res };
        return Boolean(res.accessible && res.canPush);
      },
      onItemError: (item, key, err) => {
        const msg = err instanceof ApiClientError ? err.message : 'Lỗi khi kiểm tra repo.';
        latestRepos = {
          ...latestRepos,
          [key]: buildFailedRepoResult(item, msg),
        };
      },
      commitProgress: () => setRepoResults(latestRepos),
      syncFinal: () => syncCacheToParent(orgResultsRef.current, latestRepos),
      buildSummaryToast: (ok, issues, stoppedEarly, total) => ({
        title: stoppedEarly
          ? `Đã dừng kiểm tra Repo (${ok + issues}/${total})`
          : `Hoàn tất kiểm tra ${total} Repository`,
        description: `Đủ Đọc/Ghi: ${ok} · Thiếu quyền/Lỗi: ${issues}`,
      }),
    });
  };

  const handleStopBatch = () => {
    stopRef.current = true;
    setStopping(true);
  };

  return {
    handleGrantMissingOrgs,
    handleCheckAllOrgs,
    handleCheckAllRepos,
    handleStopBatch,
  };
}
