import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { buildMemberKey, isAuthApiError, normalizeGitHubUsername } from './utils';

interface UseOrgMemberRemoveParams {
  onRefreshOrganizations: () => void;
  onAuthFailure: (message: string) => void;
  setActionError: (message: string | null) => void;
}

export function useOrgMemberRemove({
  onRefreshOrganizations,
  onAuthFailure,
  setActionError,
}: UseOrgMemberRemoveParams) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [confirmRemoveKey, setConfirmRemoveKey] = useState<string | null>(null);
  const [removingKey, setRemovingKey] = useState<string | null>(null);
  const [manualRemoveOrg, setManualRemoveOrg] = useState<string | null>(null);
  const [manualRemoveUsername, setManualRemoveUsername] = useState('');

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const toggleManualRemove = (orgSlug: string) => {
    if (manualRemoveOrg === orgSlug) {
      setManualRemoveOrg(null);
      setManualRemoveUsername('');
    } else {
      setManualRemoveOrg(orgSlug);
      setManualRemoveUsername('');
    }
  };

  const closeManualRemove = () => {
    setManualRemoveOrg(null);
    setManualRemoveUsername('');
  };

  const handleRemoveMember = async (orgSlug: string, rawUsername: string) => {
    const username = normalizeGitHubUsername(rawUsername);
    if (!orgSlug || !username) return;
    const key = buildMemberKey(orgSlug, username);
    setRemovingKey(key);
    setActionError(null);
    try {
      const res = await executeApi(
        v1.removeMember({
          org: encodeURIComponent(orgSlug),
          username: encodeURIComponent(username),
        }),
        serverConfig.useProxy
      );
      if (!mountedRef.current) return;
      setConfirmRemoveKey(null);
      if (manualRemoveOrg === orgSlug) {
        setManualRemoveOrg(null);
        setManualRemoveUsername('');
      }
      notify({
        tone: 'info',
        title: `Đã xoá @${res.username || username} khỏi ${res.org || orgSlug}`,
        description:
          res.message ||
          (res.performedByUsername ? `Thực hiện bởi: @${res.performedByUsername}` : undefined),
      });
      onRefreshOrganizations();
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      if (!mountedRef.current) return;
      const msg =
        err instanceof ApiClientError
          ? err.message
          : `Không thể xoá @${username} khỏi organization "${orgSlug}".`;
      setActionError(msg);
      notify({ tone: 'error', title: 'Xoá thành viên thất bại', description: msg });
    } finally {
      if (mountedRef.current) {
        setRemovingKey(null);
      }
    }
  };

  const handleManualRemoveSubmit = (event: FormEvent, orgSlug: string) => {
    event.preventDefault();
    void handleRemoveMember(orgSlug, manualRemoveUsername);
  };

  return {
    confirmRemoveKey,
    setConfirmRemoveKey,
    removingKey,
    manualRemoveOrg,
    manualRemoveUsername,
    setManualRemoveUsername,
    toggleManualRemove,
    closeManualRemove,
    handleRemoveMember,
    handleManualRemoveSubmit,
  };
}
