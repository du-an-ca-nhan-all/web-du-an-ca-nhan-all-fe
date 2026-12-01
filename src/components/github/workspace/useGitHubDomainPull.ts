import { useCallback, useState } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GitHubPullRepoDomainResponse,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { isAuthApiError } from '../../../utils/github';

export interface GitHubPullSummary {
  scopeLabel: string;
  items: GitHubPullRepoDomainResponse[];
}

interface UseGitHubDomainPullOptions {
  onAuthFailure: (message: string) => void;
  onAfterPull: () => void;
}

export function useGitHubDomainPull({
  onAuthFailure,
  onAfterPull,
}: UseGitHubDomainPullOptions) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [pullingOrg, setPullingOrg] = useState(false);
  const [pullingRepoKey, setPullingRepoKey] = useState<string | null>(null);
  const [pullSummary, setPullSummary] = useState<GitHubPullSummary | null>(null);

  const dismissPullSummary = useCallback(() => {
    setPullSummary(null);
  }, []);

  const handlePullOrgDomains = useCallback(
    async (org: string) => {
      if (!org) return;
      setPullingOrg(true);
      try {
        const results = await executeApi(
          v1.pullOrgRepoDomains({ org: encodeURIComponent(org) }),
          serverConfig.useProxy
        );
        const items = Array.isArray(results) ? results : [];
        const updatedCount = items.filter((i) => i.updated).length;
        setPullSummary({
          scopeLabel: `Organization ${org}`,
          items,
        });
        notify({
          tone: 'success',
          title: `Đã đồng bộ domain (${org})`,
          description: `Kiểm tra ${items.length} repository · Cập nhật mới ${updatedCount} bản ghi.`,
        });
        onAfterPull();
      } catch (err) {
        if (isAuthApiError(err)) {
          onAuthFailure(err.message);
          return;
        }
        notify({
          tone: 'error',
          title: 'Đồng bộ domain thất bại',
          description:
            err instanceof ApiClientError
              ? err.message
              : 'Không thể đồng bộ cấu hình domain từ GitHub.',
        });
      } finally {
        setPullingOrg(false);
      }
    },
    [v1, serverConfig.useProxy, notify, onAfterPull, onAuthFailure]
  );

  const handlePullSingleRepoDomain = useCallback(
    async (org: string, targetRepoName: string) => {
      const key = `${org}/${targetRepoName}`;
      setPullingRepoKey(key);
      try {
        const result = await executeApi(
          v1.pullRepoDomain({
            org: encodeURIComponent(org),
            repo: encodeURIComponent(targetRepoName),
          }),
          serverConfig.useProxy
        );
        setPullSummary({
          scopeLabel: key,
          items: result ? [result] : [],
        });
        notify({
          tone: 'success',
          title: result?.updated
            ? 'Đã cập nhật domain từ GitHub'
            : 'Đã kiểm tra domain từ GitHub',
          description:
            result?.message || `${key} · Domain: ${result?.currentDomain || 'Chưa có'}`,
        });
        onAfterPull();
      } catch (err) {
        if (isAuthApiError(err)) {
          onAuthFailure(err.message);
          return;
        }
        notify({
          tone: 'error',
          title: `Đồng bộ domain lỗi (${targetRepoName})`,
          description:
            err instanceof ApiClientError
              ? err.message
              : 'Không thể đồng bộ cấu hình domain cho repository này.',
        });
      } finally {
        setPullingRepoKey(null);
      }
    },
    [v1, serverConfig.useProxy, notify, onAfterPull, onAuthFailure]
  );

  return {
    pullingOrg,
    pullingRepoKey,
    pullSummary,
    dismissPullSummary,
    handlePullOrgDomains,
    handlePullSingleRepoDomain,
  };
}
