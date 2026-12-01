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
  buildAutoInvitePayload,
  runBatchAutoInvite,
  runSingleAutoInvite,
} from './autoInviteRunner';
import {
  getOrgAdminUsernames,
  type AutoInviteBatchState,
  type OrgAutoInviteModalProps,
  type OrgMode,
  type TargetMode,
  type ValidOrganizationItem,
} from './types';

export function useOrgAutoInvite({
  open,
  initialOrg,
  organizations,
  tokens,
  onClose,
  onInvited,
  onAuthFailure,
}: OrgAutoInviteModalProps) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [targetMode, setTargetMode] = useState<TargetMode>('token');
  const [targetTokenId, setTargetTokenId] = useState('');
  const [targetUsername, setTargetUsername] = useState('');

  const [orgMode, setOrgMode] = useState<OrgMode>('single');
  const [selectedOrg, setSelectedOrg] = useState('');
  const [selectedMultiOrgs, setSelectedMultiOrgs] = useState<Set<string>>(new Set());

  const [submitting, setSubmitting] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [singleResult, setSingleResult] = useState<GitHubOrgInviteMemberResponse | null>(null);
  const [batchState, setBatchState] = useState<AutoInviteBatchState | null>(null);

  const stopRef = useRef(false);
  const mountedRef = useRef(true);

  const validOrgs = useMemo<ValidOrganizationItem[]>(
    () =>
      organizations
        .filter((o) => Boolean(o.org?.trim()))
        .map((o) => ({
          ...o,
          slug: o.org!.trim(),
          admins: getOrgAdminUsernames(o),
        })),
    [organizations]
  );

  const candidateTokens = useMemo(() => tokens.filter((t) => Boolean(t.id)), [tokens]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopRef.current = true;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    stopRef.current = false;
    setStopping(false);
    setError(null);
    setSingleResult(null);
    setBatchState(null);
    setTargetUsername('');

    if (candidateTokens.length > 0) {
      setTargetMode('token');
      setTargetTokenId(candidateTokens[0].id || '');
    } else {
      setTargetMode('username');
      setTargetTokenId('');
    }

    if (initialOrg) {
      setOrgMode('single');
      setSelectedOrg(initialOrg);
      setSelectedMultiOrgs(new Set([initialOrg]));
    } else {
      setOrgMode(validOrgs.length > 1 ? 'multiple' : 'single');
      setSelectedOrg(validOrgs[0]?.slug || '');
      const orgsWithAdmin = validOrgs.filter((o) => o.admins.length > 0).map((o) => o.slug);
      setSelectedMultiOrgs(
        new Set(orgsWithAdmin.length > 0 ? orgsWithAdmin : validOrgs.map((o) => o.slug))
      );
    }

    return () => {
      stopRef.current = true;
    };
    // Reset only when modal opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialOrg]);

  useEscapeKey(open && !submitting, onClose);

  const selectedOrgInfo = validOrgs.find((o) => o.slug === selectedOrg);
  const allMultiSelected = validOrgs.length > 0 && selectedMultiOrgs.size === validOrgs.length;

  const toggleMultiOrg = (slug: string) => {
    if (submitting) return;
    setSelectedMultiOrgs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const toggleAllMultiOrgs = () => {
    if (submitting) return;
    if (allMultiSelected) setSelectedMultiOrgs(new Set());
    else setSelectedMultiOrgs(new Set(validOrgs.map((o) => o.slug)));
  };

  const handleStop = () => {
    stopRef.current = true;
    setStopping(true);
  };

  const inviteOrg = useCallback(
    (orgSlug: string, payload: GitHubInviteOrgMemberRequest) =>
      executeApi(
        v1.inviteMember({ org: encodeURIComponent(orgSlug) }, payload),
        serverConfig.useProxy
      ),
    [v1, serverConfig.useProxy]
  );

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSingleResult(null);
    setBatchState(null);

    if (validOrgs.length === 0) {
      setError('Chưa có Organization nào trong hệ thống.');
      return;
    }

    const built = buildAutoInvitePayload(targetMode, targetTokenId, targetUsername);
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

      await runSingleAutoInvite({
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

    const targetOrgs = validOrgs
      .map((o) => o.slug)
      .filter((slug) => selectedMultiOrgs.has(slug));
    if (targetOrgs.length === 0) {
      setError('Vui lòng chọn ít nhất 1 Organization để gửi lời mời.');
      return;
    }

    await runBatchAutoInvite({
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
    validOrgs,
    candidateTokens,
    selectedOrgInfo,
    allMultiSelected,
    toggleMultiOrg,
    toggleAllMultiOrgs,
    handleStop,
    handleSubmit,
  };
}
