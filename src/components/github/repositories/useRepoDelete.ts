import { useState } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type RepositoryEntity,
} from '../../../api';
import { useToast } from '../../../context/ToastContext';
import { isAuthApiError } from '../../../utils/github';
import type { DeleteConfirmTarget } from '../existence/DeleteConfirmModal';
import { normalizeExistenceStatus } from '../existence/existenceStatus';
import { resolveRepositoryIdentity } from './RepositoryRow';

interface UseRepoDeleteParams {
  selectedOrgFilter: string;
  onRefresh: () => void;
  onAuthFailure: (message: string) => void;
  setActionError: (message: string | null) => void;
}

export function useRepoDelete({
  selectedOrgFilter,
  onRefresh,
  onAuthFailure,
  setActionError,
}: UseRepoDeleteParams) {
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [deleteTarget, setDeleteTarget] = useState<DeleteConfirmTarget | null>(null);
  const [deletingRepo, setDeletingRepo] = useState(false);

  const requestDeleteSingleRepo = (repo: RepositoryEntity) => {
    const { rowOrg, rowRepoName } = resolveRepositoryIdentity(repo, selectedOrgFilter);
    if (!rowOrg || !rowRepoName) return;
    setDeleteTarget({
      kind: 'repo',
      org: rowOrg,
      repoName: rowRepoName,
      status: normalizeExistenceStatus(repo.existenceStatus),
    });
  };

  const requestDeleteReposByStatus = (
    targetRepos: RepositoryEntity[],
    scopeLabel: string,
    targetStatus: 'DELETED' | 'FLAGGED'
  ) => {
    if (targetRepos.length === 0) return;
    setDeleteTarget({
      kind: 'bulk-repos',
      repos: targetRepos.map((repo) => ({
        id: repo.id,
        fullRepository: resolveRepositoryIdentity(repo, selectedOrgFilter).slug,
      })),
      scopeLabel,
      targetStatus,
    });
  };

  const cancelDeleteRepo = () => {
    if (!deletingRepo) setDeleteTarget(null);
  };

  const confirmDeleteRepo = async () => {
    if (!deleteTarget) return;
    setDeletingRepo(true);
    setActionError(null);

    try {
      if (deleteTarget.kind === 'repo') {
        const res = await executeApi(
          v1.deleteRepository({
            org: encodeURIComponent(deleteTarget.org),
            repo: encodeURIComponent(deleteTarget.repoName),
          })
        );
        notify({
          tone: 'success',
          title: `Đã xoá Repository "${deleteTarget.org}/${deleteTarget.repoName}"`,
          description:
            res?.message || 'Đã xoá repository khỏi hệ thống, giữ nguyên Organization cha.',
        });
        setDeleteTarget(null);
        onRefresh();
        return;
      }

      if (deleteTarget.kind === 'bulk-repos') {
        const repoIds = deleteTarget.repos
          .map((item) => item.id)
          .filter((id): id is number => typeof id === 'number');

        const res = await executeApi(
          v1.deleteDeletedRepositories({
            org: selectedOrgFilter.trim() || undefined,
            repositoryIds: repoIds.length > 0 ? repoIds : undefined,
            targetStatuses: [deleteTarget.targetStatus] as never,
          })
        );
        const deletedCount = res?.deletedReposCount ?? 0;
        const failedCount = res?.failedItems?.length ?? 0;
        const statusLabel = deleteTarget.targetStatus === 'FLAGGED' ? 'bị gắn cờ' : 'đã bị xoá';

        notify({
          tone: failedCount > 0 ? 'info' : 'success',
          title: `Đã xoá ${deletedCount} Repository ${statusLabel}`,
          description:
            failedCount > 0
              ? `Xoá thành công ${deletedCount} repository · ${failedCount} mục bỏ qua/lỗi.`
              : `Đã dọn dẹp sạch ${deletedCount} repository khỏi hệ thống.`,
        });
        setDeleteTarget(null);
        onRefresh();
      }
    } catch (err) {
      if (isAuthApiError(err)) {
        setDeleteTarget(null);
        onAuthFailure(err.message);
        return;
      }
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Không thể xoá repository khỏi hệ thống.';
      setActionError(msg);
      notify({ tone: 'error', title: 'Xoá Repository thất bại', description: msg });
    } finally {
      setDeletingRepo(false);
    }
  };

  return {
    deleteTarget,
    deletingRepo,
    requestDeleteSingleRepo,
    requestDeleteReposByStatus,
    cancelDeleteRepo,
    confirmDeleteRepo,
  };
}
