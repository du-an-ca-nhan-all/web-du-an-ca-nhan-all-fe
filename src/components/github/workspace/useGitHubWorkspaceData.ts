import { useCallback, useEffect, useState } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GitHubOrganizationResponse,
  type GitHubTokenResponse,
  type RootDomainEntity,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { isAuthApiError } from '../../../utils/github';

interface UseGitHubWorkspaceDataOptions {
  superTokenOnly: boolean;
  onAuthFailure: (message: string) => void;
}

function deduplicateOrganizations(
  rawList: GitHubOrganizationResponse[]
): GitHubOrganizationResponse[] {
  const dedupMap = new Map<string, GitHubOrganizationResponse>();
  for (const item of rawList) {
    const rawOrg = item.org || '';
    const trimmedOrg = rawOrg.trim();
    if (!trimmedOrg) continue;
    const key = trimmedOrg.toLowerCase();
    const isClean = rawOrg === trimmedOrg;
    const existing = dedupMap.get(key);
    if (!existing || isClean) {
      dedupMap.set(key, {
        ...item,
        org: trimmedOrg,
        name: item.name?.trim() || trimmedOrg,
        repoCount: item.repoCount ?? existing?.repoCount,
      });
    } else if (existing.repoCount == null && item.repoCount != null) {
      dedupMap.set(key, {
        ...existing,
        repoCount: item.repoCount,
      });
    }
  }
  return Array.from(dedupMap.values());
}

export function useGitHubWorkspaceData({
  superTokenOnly,
  onAuthFailure,
}: UseGitHubWorkspaceDataOptions) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();

  const [organizations, setOrganizations] = useState<GitHubOrganizationResponse[]>([]);
  const [orgsError, setOrgsError] = useState<string | null>(null);

  const [rootDomains, setRootDomains] = useState<RootDomainEntity[]>([]);
  const [rootDomainsLoading, setRootDomainsLoading] = useState(true);
  const [rootDomainsError, setRootDomainsError] = useState<string | null>(null);

  const [tokens, setTokens] = useState<GitHubTokenResponse[]>([]);
  const [tokensLoading, setTokensLoading] = useState(true);
  const [tokensError, setTokensError] = useState<string | null>(null);

  const loadOrganizations = useCallback(async () => {
    setOrgsError(null);
    try {
      const list = await executeApi(
        v1.getAllOrganizations({ includeRepoCount: true }),
        serverConfig.useProxy
      );
      const rawList = Array.isArray(list) ? list : [];
      setOrganizations(deduplicateOrganizations(rawList));
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      setOrgsError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể tải danh sách Organization từ máy chủ.'
      );
    }
  }, [v1, serverConfig.useProxy, onAuthFailure]);

  const loadRootDomains = useCallback(async () => {
    setRootDomainsLoading(true);
    setRootDomainsError(null);
    try {
      const list = await executeApi(v1.getAllRootDomains(), serverConfig.useProxy);
      setRootDomains(Array.isArray(list) ? list : []);
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      setRootDomainsError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể tải danh sách tên miền gốc từ máy chủ.'
      );
    } finally {
      setRootDomainsLoading(false);
    }
  }, [v1, serverConfig.useProxy, onAuthFailure]);

  const loadTokens = useCallback(async () => {
    setTokensLoading(true);
    setTokensError(null);
    try {
      const list = await executeApi(
        v1.getAllTokens({ superTokenOnly }),
        serverConfig.useProxy
      );
      setTokens(Array.isArray(list) ? list : []);
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      setTokensError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể tải danh sách GitHub token từ máy chủ.'
      );
    } finally {
      setTokensLoading(false);
    }
  }, [v1, superTokenOnly, serverConfig.useProxy, onAuthFailure]);

  useEffect(() => {
    void loadOrganizations();
    void loadRootDomains();
  }, [loadOrganizations, loadRootDomains]);

  useEffect(() => {
    void loadTokens();
  }, [loadTokens]);

  return {
    organizations,
    orgsError,
    loadOrganizations,
    rootDomains,
    rootDomainsLoading,
    rootDomainsError,
    loadRootDomains,
    tokens,
    tokensLoading,
    tokensError,
    loadTokens,
  };
}
