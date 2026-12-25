import { useState } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GitHubOrganizationResponse,
} from '../../../api';
import { useToast } from '../../../context/ToastContext';
import type { DeleteConfirmTarget } from '../existence/DeleteConfirmModal';
import { normalizeExistenceStatus } from '../existence/existenceStatus';
import { isAuthApiError } from './utils';

interface UseOrgDeleteParams {
  onRefreshOrganizations: () => void;
  onRefreshRepositories: () => void;
  onAuthFailure: (message: string) => void;
  setActionError: (message: string | null) => void;
}

export function useOrgDelete({
  onRefreshOrganizations,
  onRefreshRepositories,
  onAuthFailure,
  setActionError,
}: UseOrgDeleteParams) {
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [deleteTarget, setDeleteTarget] = useState<DeleteConfirmTarget | null>(null);
  const [deletingOrg, setDeletingOrg] = useState(false);

  const requestDeleteSingleOrg = (
    orgItem: GitHubOrganizationResponse,
    repoCount: number
  ) => {
    const slug = (orgItem.org || '').trim();
    if (!slug) return;
    setDeleteTarget({
      kind: 'org',
      org: slug,
      repoCount,
      status: normalizeExistenceStatus(orgItem.existenceStatus),
    });
  };

  const requestDeleteAllDeletedOrgs = (
    deletedOrgs: Array<{ org: string; repoCount: number }>
  ) => {
    if (deletedOrgs.length === 0) return;
    const totalReposCount = deletedOrgs.reduce((acc, item) => acc + item.repoCount, 0);
    setDeleteTarget({
      kind: 'bulk-orgs',
      orgs: deletedOrgs,
      totalReposCount,
    });
  };

  const cancelDeleteOrg = () => {
    if (!deletingOrg) {
      setDeleteTarget(null);
    }
  };

  const confirmDeleteOrg = async () => {
    if (!deleteTarget) return;
    setDeletingOrg(true);
    setActionError(null);

    try {
      if (deleteTarget.kind === 'org') {
        const res = await executeApi(
          v1.deleteOrganization({ org: encodeURIComponent(deleteTarget.org) })
        );
        const deletedRepos = res?.deletedReposCount ?? deleteTarget.repoCount;
        notify({
          tone: 'success',
          title: `Đã xoá Organization "${deleteTarget.org}"`,
          description: `Đã xoá Organization cùng ${deletedRepos} repository con khỏi hệ thống.`,
        });
        setDeleteTarget(null);
        onRefreshOrganizations();
        onRefreshRepositories();
        return;
      }

      if (deleteTarget.kind === 'bulk-orgs') {
        const res = await executeApi(
          v1.deleteDeletedOrganizations({
            orgs: deleteTarget.orgs.map((item) => item.org),
          })
        );
        const deletedCount = res?.deletedOrgsCount ?? 0;
        const deletedRepos = res?.deletedReposCount ?? 0;
        const failedCount = res?.failedItems?.length ?? 0;

        notify({
          tone: failedCount > 0 ? 'info' : 'success',
          title: `Đã xoá ${deletedCount} Organization đã bị xoá`,
          description: `Xoá kèm ${deletedRepos} repository con${
            failedCount > 0 ? ` · ${failedCount} mục bỏ qua/lỗi` : ''
          }.`,
        });
        setDeleteTarget(null);
        onRefreshOrganizations();
        onRefreshRepositories();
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
          : 'Không thể xoá Organization khỏi hệ thống.';
      setActionError(msg);
      notify({ tone: 'error', title: 'Xoá Organization thất bại', description: msg });
    } finally {
      setDeletingOrg(false);
    }
  };

  return {
    deleteTarget,
    deletingOrg,
    requestDeleteSingleOrg,
    requestDeleteAllDeletedOrgs,
    cancelDeleteOrg,
    confirmDeleteOrg,
  };
}
