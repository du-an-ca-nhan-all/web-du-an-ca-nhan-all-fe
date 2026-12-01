import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GitHubTokenOrgAccessCheckResponse,
  type GitHubTokenResponse,
  type OrganizationEntity,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useCopyFeedback } from '../../../hooks/useCopyFeedback';
import { isAuthApiError } from '../../../utils/github';
import { hasOrgAdminAccess } from '../token-access-check/utils';

interface UseTokensActionsOptions {
  superTokens: GitHubTokenResponse[];
  organizations: OrganizationEntity[];
  onRefresh: () => void;
  onAuthFailure: (message: string) => void;
  onTokenOrgsChecked: (
    tokenId: string,
    orgs: Record<string, GitHubTokenOrgAccessCheckResponse>
  ) => void;
}

export function useTokensActions({
  superTokens,
  organizations,
  onRefresh,
  onAuthFailure,
  onTokenOrgsChecked,
}: UseTokensActionsOptions) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();
  const { copiedKey: copiedId, copyText } = useCopyFeedback();

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [checkingAllSuperTokens, setCheckingAllSuperTokens] = useState(false);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleCopyId = useCallback((id?: string) => copyText(id, id), [copyText]);

  const handleMutationError = useCallback(
    (err: unknown, fallbackMessage: string) => {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      setActionError(err instanceof ApiClientError ? err.message : fallbackMessage);
    },
    [onAuthFailure]
  );

  const handleCheckAllSuperTokens = useCallback(async () => {
    const validOrgs = organizations.map((o) => (o.org || '').trim()).filter(Boolean);
    if (superTokens.length === 0 || validOrgs.length === 0) return;

    setCheckingAllSuperTokens(true);
    setActionError(null);

    let fullCount = 0;
    let partialCount = 0;

    for (const item of superTokens) {
      if (!mountedRef.current) return;
      if (!item.id) continue;

      const tokenOrgResults: Record<string, GitHubTokenOrgAccessCheckResponse> = {};
      let allOrgsOk = true;

      for (const orgSlug of validOrgs) {
        if (!mountedRef.current) return;
        const key = orgSlug.toLowerCase();
        try {
          const res = await executeApi(
            v1.checkTokenOrgAccess({
              id: encodeURIComponent(item.id),
              org: encodeURIComponent(orgSlug),
            }),
            serverConfig.useProxy
          );
          tokenOrgResults[key] = res;
          if (!hasOrgAdminAccess(res)) allOrgsOk = false;
        } catch (err) {
          if (!mountedRef.current) return;
          if (isAuthApiError(err)) {
            setCheckingAllSuperTokens(false);
            onAuthFailure(err.message);
            return;
          }
          allOrgsOk = false;
          tokenOrgResults[key] = {
            org: orgSlug,
            accessible: false,
            error: err instanceof ApiClientError ? err.message : 'Lỗi kiểm tra quyền org.',
          };
        }
      }

      if (!mountedRef.current) return;
      onTokenOrgsChecked(item.id, tokenOrgResults);

      if (allOrgsOk) fullCount += 1;
      else partialCount += 1;
    }

    if (!mountedRef.current) return;
    setCheckingAllSuperTokens(false);
    notify({
      tone: partialCount === 0 ? 'success' : 'info',
      title: `Đã kiểm tra quyền Org cho ${superTokens.length} Super Token`,
      description: `Đủ quyền toàn bộ ${validOrgs.length} Org: ${fullCount} · Thiếu quyền: ${partialCount}`,
    });
  }, [organizations, superTokens, v1, serverConfig.useProxy, onAuthFailure, onTokenOrgsChecked, notify]);

  const handleToggleFlags = useCallback(
    async (
      item: GitHubTokenResponse,
      next: { isActive?: boolean; isSuperToken?: boolean }
    ) => {
      if (!item.id) return;
      setUpdatingId(item.id);
      setActionError(null);
      try {
        await executeApi(
          v1.updateToken(
            { id: encodeURIComponent(item.id) },
            {
              isActive: next.isActive ?? item.isActive,
              isSuperToken: next.isSuperToken ?? item.isSuperToken,
            }
          ),
          serverConfig.useProxy
        );
        if (!mountedRef.current) return;
        notify({
          tone: 'success',
          title: 'Đã cập nhật trạng thái token',
          description: item.accountUsername
            ? `@${item.accountUsername} · ${item.tokenPreview || item.id}`
            : item.tokenPreview || item.id,
        });
        onRefresh();
      } catch (err) {
        if (!mountedRef.current) return;
        handleMutationError(err, 'Không thể cập nhật token.');
      } finally {
        if (mountedRef.current) setUpdatingId(null);
      }
    },
    [v1, serverConfig.useProxy, notify, onRefresh, handleMutationError]
  );

  const handleSyncAccount = useCallback(
    async (item: GitHubTokenResponse) => {
      if (!item.id) return;
      setSyncingId(item.id);
      setActionError(null);
      try {
        const updated = await executeApi(
          v1.syncAccountInfo({ id: encodeURIComponent(item.id) }),
          serverConfig.useProxy
        );
        if (!mountedRef.current) return;
        notify({
          tone: 'success',
          title: 'Đã đồng bộ thông tin GitHub account',
          description: updated.accountUsername
            ? `@${updated.accountUsername}${updated.accountEmail ? ` · ${updated.accountEmail}` : ''}`
            : item.tokenPreview || item.id,
        });
        onRefresh();
      } catch (err) {
        if (!mountedRef.current) return;
        handleMutationError(err, 'Không thể đồng bộ thông tin tài khoản GitHub cho token này.');
      } finally {
        if (mountedRef.current) setSyncingId(null);
      }
    },
    [v1, serverConfig.useProxy, notify, onRefresh, handleMutationError]
  );

  const handleDelete = useCallback(
    async (item: GitHubTokenResponse) => {
      if (!item.id) return;
      setDeletingId(item.id);
      setActionError(null);
      try {
        await executeApi(
          v1.deleteToken({ id: encodeURIComponent(item.id) }),
          serverConfig.useProxy
        );
        if (!mountedRef.current) return;
        setConfirmDeleteId(null);
        notify({
          tone: 'info',
          title: 'Đã xóa GitHub token',
          description: item.accountUsername
            ? `@${item.accountUsername} (${item.tokenPreview || item.id})`
            : item.tokenPreview || item.id,
        });
        onRefresh();
      } catch (err) {
        if (!mountedRef.current) return;
        handleMutationError(err, 'Không thể xóa GitHub token này.');
      } finally {
        if (mountedRef.current) setDeletingId(null);
      }
    },
    [v1, serverConfig.useProxy, notify, onRefresh, handleMutationError]
  );

  return {
    updatingId,
    syncingId,
    confirmDeleteId,
    setConfirmDeleteId,
    deletingId,
    actionError,
    copiedId,
    checkingAllSuperTokens,
    handleCopyId,
    handleCheckAllSuperTokens,
    handleToggleFlags,
    handleSyncAccount,
    handleDelete,
  };
}
