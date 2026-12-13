import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GitHubTokenResponse,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import type {
  NormalizedRepoTarget,
  OrgResultsMap,
  RepoResultsMap,
} from './types';
import {
  buildFailedOrgResult,
  buildFailedRepoResult,
  buildGrantedOrgResult,
  formatAutoJoinDescription,
  isAuthApiError,
} from './utils';

interface UseTokenAccessSingleActionsParams {
  token: GitHubTokenResponse | null;
  tokenId: string;
  mountedRef: MutableRefObject<boolean>;
  activeTokenIdRef: MutableRefObject<string>;
  orgResultsRef: MutableRefObject<OrgResultsMap>;
  repoResultsRef: MutableRefObject<RepoResultsMap>;
  setOrgResults: Dispatch<SetStateAction<OrgResultsMap>>;
  setRepoResults: Dispatch<SetStateAction<RepoResultsMap>>;
  setCheckingOrgKey: Dispatch<SetStateAction<string | null>>;
  setCheckingRepoKey: Dispatch<SetStateAction<string | null>>;
  setGrantingOrgKey: Dispatch<SetStateAction<string | null>>;
  setError: Dispatch<SetStateAction<string | null>>;
  syncCacheToParent: (nextOrgs: OrgResultsMap, nextRepos: RepoResultsMap) => void;
  onOrganizationsUpdated?: () => void;
  onAuthFailure: (message: string) => void;
}

export function useTokenAccessSingleActions({
  token,
  tokenId,
  mountedRef,
  activeTokenIdRef,
  orgResultsRef,
  repoResultsRef,
  setOrgResults,
  setRepoResults,
  setCheckingOrgKey,
  setCheckingRepoKey,
  setGrantingOrgKey,
  setError,
  syncCacheToParent,
  onOrganizationsUpdated,
  onAuthFailure,
}: UseTokenAccessSingleActionsParams) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const isStillActive = (runTokenId: string) =>
    mountedRef.current && activeTokenIdRef.current === runTokenId;

  const checkSingleOrg = async (orgSlug: string) => {
    const runTokenId = tokenId;
    if (!runTokenId || !orgSlug) return;
    const key = orgSlug.toLowerCase();
    setCheckingOrgKey(key);
    setError(null);
    try {
      const res = await executeApi(
        v1.checkTokenOrgAccess({
          id: encodeURIComponent(runTokenId),
          org: encodeURIComponent(orgSlug),
        }),
        serverConfig.useProxy
      );
      if (!isStillActive(runTokenId)) return;
      const nextOrgs = { ...orgResultsRef.current, [key]: res };
      setOrgResults(nextOrgs);
      syncCacheToParent(nextOrgs, repoResultsRef.current);
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      if (!isStillActive(runTokenId)) return;
      const msg =
        err instanceof ApiClientError
          ? err.message
          : `Không thể kiểm tra quyền truy cập org "${orgSlug}".`;
      const failedRes = buildFailedOrgResult(undefined, orgSlug, msg);
      const nextOrgs = { ...orgResultsRef.current, [key]: failedRes };
      setOrgResults(nextOrgs);
      syncCacheToParent(nextOrgs, repoResultsRef.current);
    } finally {
      if (isStillActive(runTokenId)) setCheckingOrgKey(null);
    }
  };

  const checkSingleRepo = async (target: NormalizedRepoTarget) => {
    const runTokenId = tokenId;
    if (!runTokenId) return;
    setCheckingRepoKey(target.key);
    setError(null);
    try {
      const res = await executeApi(
        v1.checkTokenRepoAccess({
          id: encodeURIComponent(runTokenId),
          org: encodeURIComponent(target.org),
          repo: encodeURIComponent(target.repoName),
        }),
        serverConfig.useProxy
      );
      if (!isStillActive(runTokenId)) return;
      const nextRepos = { ...repoResultsRef.current, [target.key]: res };
      setRepoResults(nextRepos);
      syncCacheToParent(orgResultsRef.current, nextRepos);
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      if (!isStillActive(runTokenId)) return;
      const msg =
        err instanceof ApiClientError
          ? err.message
          : `Không thể kiểm tra quyền truy cập repo "${target.fullRepository}".`;
      const failedRes = buildFailedRepoResult(target, msg);
      const nextRepos = { ...repoResultsRef.current, [target.key]: failedRes };
      setRepoResults(nextRepos);
      syncCacheToParent(orgResultsRef.current, nextRepos);
    } finally {
      if (isStillActive(runTokenId)) setCheckingRepoKey(null);
    }
  };

  const grantSingleOrg = async (orgSlug: string) => {
    const runTokenId = tokenId;
    if (!token || !runTokenId || !orgSlug) return;
    const key = orgSlug.toLowerCase();
    setGrantingOrgKey(key);
    setError(null);
    try {
      const joinRes = await executeApi(
        v1.autoJoinOrganization({
          id: encodeURIComponent(runTokenId),
          org: encodeURIComponent(orgSlug),
        }),
        serverConfig.useProxy
      );
      if (!isStillActive(runTokenId)) return;
      const nextOrgs = {
        ...orgResultsRef.current,
        [key]: buildGrantedOrgResult(orgResultsRef.current[key], orgSlug, joinRes, token),
      };
      setOrgResults(nextOrgs);
      syncCacheToParent(nextOrgs, repoResultsRef.current);
      onOrganizationsUpdated?.();
      notify({
        tone: 'success',
        title: `Đã cấp quyền vào ${joinRes.org || orgSlug}`,
        description: formatAutoJoinDescription(joinRes, orgSlug),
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
          : `Không thể tự động cấp quyền vào org "${orgSlug}".`;
      const failedRes = buildFailedOrgResult(orgResultsRef.current[key], orgSlug, msg, true);
      const nextOrgs = { ...orgResultsRef.current, [key]: failedRes };
      setOrgResults(nextOrgs);
      syncCacheToParent(nextOrgs, repoResultsRef.current);
      onOrganizationsUpdated?.();
      notify({
        tone: 'error',
        title: `Cấp quyền thất bại (${orgSlug})`,
        description: msg,
      });
    } finally {
      if (isStillActive(runTokenId)) setGrantingOrgKey(null);
    }
  };

  return {
    checkSingleOrg,
    checkSingleRepo,
    grantSingleOrg,
  };
}
