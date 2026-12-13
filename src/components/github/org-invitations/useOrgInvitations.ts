import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GitHubOrgInvitationResponse,
  type GitHubTokenResponse,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { isAuthApiError } from '../../../utils/github';
import {
  countPendingInvitations,
  filterInvitationsBySearch,
  isPendingInvitation,
  type InvitationStateFilter,
} from './invitationHelpers';
import { useInvitationActions } from './useInvitationActions';

export type { InvitationStateFilter };

interface UseOrgInvitationsParams {
  token: GitHubTokenResponse | null;
  onPendingCountUpdated?: (tokenId: string, pendingCount: number) => void;
  onMembershipChanged?: () => void;
  onAuthFailure: (message: string) => void;
}

export function useOrgInvitations({
  token,
  onPendingCountUpdated,
  onMembershipChanged,
  onAuthFailure,
}: UseOrgInvitationsParams) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();

  const [stateFilter, setStateFilter] = useState<InvitationStateFilter>('pending');
  const [invitations, setInvitations] = useState<GitHubOrgInvitationResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const tokenId = token?.id || '';
  const mountedRef = useRef(true);
  const loadRequestIdRef = useRef(0);
  const onPendingCountUpdatedRef = useRef(onPendingCountUpdated);
  onPendingCountUpdatedRef.current = onPendingCountUpdated;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const pendingInvitations = useMemo(
    () => invitations.filter((item) => Boolean(item.org) && isPendingInvitation(item)),
    [invitations]
  );

  const visibleInvitations = useMemo(
    () => filterInvitationsBySearch(invitations, search),
    [invitations, search]
  );

  const clearActionErrorRef = useRef<() => void>(() => undefined);

  const loadInvitations = useCallback(
    async (targetState: InvitationStateFilter) => {
      if (!tokenId) return;
      const requestId = ++loadRequestIdRef.current;
      setLoading(true);
      setError(null);
      clearActionErrorRef.current();
      try {
        const list = await executeApi(
          v1.listOrgInvitations({ id: encodeURIComponent(tokenId), state: targetState }),
          serverConfig.useProxy
        );
        if (!mountedRef.current || loadRequestIdRef.current !== requestId) return;
        const safeList = Array.isArray(list) ? list : [];
        setInvitations(safeList);

        if (onPendingCountUpdatedRef.current) {
          if (targetState === 'pending') {
            onPendingCountUpdatedRef.current(tokenId, safeList.length);
          } else if (targetState === 'all') {
            onPendingCountUpdatedRef.current(tokenId, countPendingInvitations(safeList));
          }
        }
      } catch (err) {
        if (!mountedRef.current || loadRequestIdRef.current !== requestId) return;
        if (isAuthApiError(err)) {
          onAuthFailure(err.message);
          return;
        }
        setError(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể tải danh sách lời mời Organization từ GitHub.'
        );
        setInvitations([]);
      } finally {
        if (mountedRef.current && loadRequestIdRef.current === requestId) {
          setLoading(false);
        }
      }
    },
    [tokenId, v1, serverConfig.useProxy, onAuthFailure]
  );

  const actions = useInvitationActions({
    tokenId,
    stateFilter,
    pendingInvitations,
    onReload: loadInvitations,
    onMembershipChanged,
    onAuthFailure,
  });

  clearActionErrorRef.current = () => actions.setActionError(null);
  const resetActionStateRef = useRef(actions.resetActionState);
  resetActionStateRef.current = actions.resetActionState;

  useEffect(() => {
    if (!tokenId) return;
    setStateFilter('pending');
    setSearch('');
    resetActionStateRef.current();
    void loadInvitations('pending');
  }, [tokenId, loadInvitations]);

  const handleStateFilterChange = useCallback(
    (nextState: InvitationStateFilter) => {
      if (actions.isBusy) return;
      setStateFilter(nextState);
      actions.setConfirmDeclineOrg(null);
      void loadInvitations(nextState);
    },
    [actions.isBusy, actions.setConfirmDeclineOrg, loadInvitations]
  );

  return {
    stateFilter,
    invitations,
    loading,
    error,
    search,
    setSearch,
    actingKey: actions.actingKey,
    confirmDeclineOrg: actions.confirmDeclineOrg,
    setConfirmDeclineOrg: actions.setConfirmDeclineOrg,
    acceptingAll: actions.acceptingAll,
    actionError: actions.actionError,
    pendingInvitations,
    visibleInvitations,
    isBusy: actions.isBusy,
    loadInvitations,
    handleStateFilterChange,
    handleRespond: actions.handleRespond,
    handleAcceptAllPending: actions.handleAcceptAllPending,
  };
}
