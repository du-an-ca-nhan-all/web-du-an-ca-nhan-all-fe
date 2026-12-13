import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  executeApi,
  useBackendClient,
  type GitHubInviteOrgMemberRequest,
  type GitHubOrgInviteMemberResponse,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useEscapeKey } from '../../../hooks/useEscapeKey';
import {
  buildInviteTargetPayload,
  runBatchOrgInvite,
  runSingleOrgInvite,
} from './inviteRunner';
import type {
  InviteBatchState,
  InviteOrgMemberModalProps,
  OrgMode,
  TargetMode,
} from './types';
import { useManagedOrgs } from './useManagedOrgs';

export function useInviteOrgMember({
  inviterToken,
  allTokens,
  onClose,
  onInvited,
  onAuthFailure,
}: InviteOrgMemberModalProps) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  // Target user selection (from token list or manual username)
  const [targetMode, setTargetMode] = useState<TargetMode>('token');
  const [targetTokenId, setTargetTokenId] = useState('');
  const [targetUsername, setTargetUsername] = useState('');

  // Target organization mode & submission state
  const [orgMode, setOrgMode] = useState<OrgMode>('single');
  const [submitting, setSubmitting] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [singleResult, setSingleResult] = useState<GitHubOrgInviteMemberResponse | null>(null);
  const [batchState, setBatchState] = useState<InviteBatchState | null>(null);

  const stopRef = useRef(false);
  const mountedRef = useRef(true);

  const inviterTokenId = inviterToken?.id || '';

  const candidateTargetTokens = useMemo(
    () => allTokens.filter((t) => Boolean(t.id) && t.id !== inviterTokenId),
    [allTokens, inviterTokenId]
  );

  const {
    managedOrgs,
    orgsLoading,
    orgsError,
    selectedOrg,
    setSelectedOrg,
    selectedMultiOrgs,
    allMultiSelected,
    loadManagedOrgs,
    toggleMultiOrg,
    toggleAllMultiOrgs,
  } = useManagedOrgs({
    inviterTokenId,
    submitting,
    mountedRef,
    onAuthFailure,
  });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopRef.current = true;
    };
  }, []);

  useEffect(() => {
    if (!inviterTokenId) return;
    stopRef.current = false;
    setStopping(false);
    setError(null);
    setSingleResult(null);
    setBatchState(null);
    setOrgMode('single');
    setTargetUsername('');

    if (candidateTargetTokens.length > 0) {
      setTargetMode('token');
      setTargetTokenId(candidateTargetTokens[0].id || '');
    } else {
      setTargetMode('username');
      setTargetTokenId('');
    }

    void loadManagedOrgs();
    return () => {
      stopRef.current = true;
    };
    // Reset only when modal opens for a token
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inviterTokenId]);

  useEscapeKey(Boolean(inviterTokenId) && !submitting, onClose);

  const handleStop = () => {
    stopRef.current = true;
    setStopping(true);
  };

  const inviteOrg = useCallback(
    (orgSlug: string, payload: GitHubInviteOrgMemberRequest) =>
      executeApi(
        v1.inviteMemberToOrg(
          {
            id: encodeURIComponent(inviterTokenId),
            org: encodeURIComponent(orgSlug),
          },
          payload
        ),
        serverConfig.useProxy
      ),
    [inviterTokenId, v1, serverConfig.useProxy]
  );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSingleResult(null);
    setBatchState(null);

    if (managedOrgs.length === 0) {
      setError('Token này chưa quản lý (quyền admin) Organization nào.');
      return;
    }

    const built = buildInviteTargetPayload(targetMode, targetTokenId, targetUsername);
    if (!built.payload) {
      setError(built.error ?? 'Vui lòng nhập thông tin tài khoản cần mời.');
      return;
    }

    if (orgMode === 'single') {
      const targetOrg = selectedOrg.trim();
      if (!targetOrg) {
        setError('Vui lòng chọn Organization.');
        return;
      }

      await runSingleOrgInvite({
        targetOrg,
        payload: built.payload,
        inviteOrg,
        mountedRef,
        onInvited,
        onAuthFailure,
        setSubmitting,
        setSingleResult,
        setError,
        notify,
      });
      return;
    }

    const targetOrgs = managedOrgs
      .map((o) => o.org!.trim())
      .filter((org) => selectedMultiOrgs.has(org));
    if (targetOrgs.length === 0) {
      setError('Vui lòng chọn ít nhất 1 Organization để gửi lời mời.');
      return;
    }

    await runBatchOrgInvite({
      targetOrgs,
      payload: built.payload,
      inviteOrg,
      stopRef,
      mountedRef,
      onInvited,
      onAuthFailure,
      setSubmitting,
      setStopping,
      setBatchState,
      notify,
    });
  };

  return {
    managedOrgs,
    orgsLoading,
    orgsError,
    targetMode,
    setTargetMode,
    targetTokenId,
    setTargetTokenId,
    targetUsername,
    setTargetUsername,
    orgMode,
    setOrgMode,
    selectedOrg,
    setSelectedOrg,
    selectedMultiOrgs,
    submitting,
    stopping,
    error,
    singleResult,
    batchState,
    candidateTargetTokens,
    allMultiSelected,
    loadManagedOrgs,
    toggleMultiOrg,
    toggleAllMultiOrgs,
    handleStop,
    handleSubmit,
  };
}
