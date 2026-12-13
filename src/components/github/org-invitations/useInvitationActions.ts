import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ApiClientError,
  executeApi,
  GitHubOrgInvitationActionRequestActionEnum,
  useBackendClient,
  type GitHubOrgInvitationResponse,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { isAuthApiError } from '../../../utils/github';
import type { InvitationStateFilter } from './invitationHelpers';

interface UseInvitationActionsParams {
  tokenId: string;
  stateFilter: InvitationStateFilter;
  pendingInvitations: GitHubOrgInvitationResponse[];
  onReload: (targetState: InvitationStateFilter) => Promise<void>;
  onMembershipChanged?: () => void;
  onAuthFailure: (message: string) => void;
}

export function useInvitationActions({
  tokenId,
  stateFilter,
  pendingInvitations,
  onReload,
  onMembershipChanged,
  onAuthFailure,
}: UseInvitationActionsParams) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [actingKey, setActingKey] = useState<string | null>(null);
  const [confirmDeclineOrg, setConfirmDeclineOrg] = useState<string | null>(null);
  const [acceptingAll, setAcceptingAll] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const submitInvitationAction = useCallback(
    (org: string, action: GitHubOrgInvitationActionRequestActionEnum) =>
      executeApi(
        v1.respondToOrgInvitation(
          { id: encodeURIComponent(tokenId), org: encodeURIComponent(org) },
          { action }
        ),
        serverConfig.useProxy
      ),
    [tokenId, v1, serverConfig.useProxy]
  );

  const handleRespond = useCallback(
    async (org: string, action: GitHubOrgInvitationActionRequestActionEnum) => {
      if (!tokenId || !org) return;
      setActingKey(`${org}:${action}`);
      setActionError(null);
      try {
        const res = await submitInvitationAction(org, action);
        if (!mountedRef.current) return;
        setConfirmDeclineOrg(null);
        const isAccept = action === GitHubOrgInvitationActionRequestActionEnum.ACCEPT;
        notify({
          tone: isAccept ? 'success' : 'info',
          title: isAccept
            ? `Đã đồng ý lời mời vào ${org}`
            : `Đã từ chối lời mời vào ${org}`,
          description: res.message || (res.role ? `Vai trò: ${res.role}` : undefined),
        });
        onMembershipChanged?.();
        await onReload(stateFilter);
      } catch (err) {
        if (!mountedRef.current) return;
        if (isAuthApiError(err)) {
          onAuthFailure(err.message);
          return;
        }
        setActionError(
          err instanceof ApiClientError
            ? err.message
            : `Không thể xử lý lời mời cho organization "${org}".`
        );
      } finally {
        if (mountedRef.current) setActingKey(null);
      }
    },
    [tokenId, submitInvitationAction, notify, onMembershipChanged, onReload, stateFilter, onAuthFailure]
  );

  const handleAcceptAllPending = useCallback(async () => {
    if (!tokenId || pendingInvitations.length === 0) return;
    setAcceptingAll(true);
    setActionError(null);
    setConfirmDeclineOrg(null);

    let okCount = 0;
    let errCount = 0;

    for (const item of pendingInvitations) {
      if (!mountedRef.current) return;
      if (!item.org) continue;
      try {
        await submitInvitationAction(
          item.org,
          GitHubOrgInvitationActionRequestActionEnum.ACCEPT
        );
        okCount += 1;
      } catch (err) {
        if (!mountedRef.current) return;
        if (isAuthApiError(err)) {
          setAcceptingAll(false);
          onAuthFailure(err.message);
          return;
        }
        errCount += 1;
      }
    }

    if (!mountedRef.current) return;
    setAcceptingAll(false);
    notify({
      tone: errCount === 0 ? 'success' : okCount > 0 ? 'info' : 'error',
      title: `Đã đồng ý ${okCount}/${pendingInvitations.length} lời mời`,
      description: errCount > 0 ? `Có ${errCount} lời mời gặp lỗi khi xử lý.` : undefined,
    });
    if (okCount > 0) onMembershipChanged?.();
    await onReload(stateFilter);
  }, [
    tokenId,
    pendingInvitations,
    submitInvitationAction,
    onAuthFailure,
    notify,
    onMembershipChanged,
    onReload,
    stateFilter,
  ]);

  const resetActionState = useCallback(() => {
    setConfirmDeclineOrg(null);
    setActionError(null);
  }, []);

  return {
    actingKey,
    confirmDeclineOrg,
    setConfirmDeclineOrg,
    acceptingAll,
    actionError,
    setActionError,
    isBusy: Boolean(actingKey) || acceptingAll,
    handleRespond,
    handleAcceptAllPending,
    resetActionState,
  };
}
