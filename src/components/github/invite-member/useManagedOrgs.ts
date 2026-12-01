import { useCallback, useState } from 'react';
import type { MutableRefObject } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GitHubOrgInvitationResponse,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { isAuthApiError } from '../../../utils/github';

interface UseManagedOrgsOptions {
  inviterTokenId: string;
  submitting: boolean;
  mountedRef: MutableRefObject<boolean>;
  onAuthFailure: (message: string) => void;
}

export function useManagedOrgs({
  inviterTokenId,
  submitting,
  mountedRef,
  onAuthFailure,
}: UseManagedOrgsOptions) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();

  const [managedOrgs, setManagedOrgs] = useState<GitHubOrgInvitationResponse[]>([]);
  const [orgsLoading, setOrgsLoading] = useState(false);
  const [orgsError, setOrgsError] = useState<string | null>(null);
  const [selectedOrg, setSelectedOrg] = useState('');
  const [selectedMultiOrgs, setSelectedMultiOrgs] = useState<Set<string>>(new Set());

  const loadManagedOrgs = useCallback(async () => {
    if (!inviterTokenId) return;
    setOrgsLoading(true);
    setOrgsError(null);
    try {
      const memberships = await executeApi(
        v1.listOrgInvitations({
          id: encodeURIComponent(inviterTokenId),
          state: 'active',
        }),
        serverConfig.useProxy
      );
      if (!mountedRef.current) return;
      const list = Array.isArray(memberships) ? memberships : [];
      const adminOrgs = list.filter(
        (item) =>
          Boolean(item.org?.trim()) &&
          (item.role || '').toLowerCase() === 'admin' &&
          (item.state || '').toLowerCase() === 'active'
      );
      setManagedOrgs(adminOrgs);
      if (adminOrgs.length > 0) {
        const slugs = adminOrgs.map((o) => o.org!.trim());
        setSelectedOrg((prev) => (prev && slugs.includes(prev) ? prev : slugs[0]));
        setSelectedMultiOrgs(new Set(slugs));
      } else {
        setSelectedOrg('');
        setSelectedMultiOrgs(new Set());
      }
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      if (!mountedRef.current) return;
      setOrgsError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể tải danh sách Organization do token này quản lý.'
      );
      setManagedOrgs([]);
      setSelectedOrg('');
      setSelectedMultiOrgs(new Set());
    } finally {
      if (mountedRef.current) setOrgsLoading(false);
    }
  }, [inviterTokenId, v1, serverConfig.useProxy, mountedRef, onAuthFailure]);

  const allMultiSelected =
    managedOrgs.length > 0 && selectedMultiOrgs.size === managedOrgs.length;

  const toggleMultiOrg = (orgSlug: string) => {
    if (submitting) return;
    setSelectedMultiOrgs((prev) => {
      const next = new Set(prev);
      if (next.has(orgSlug)) next.delete(orgSlug);
      else next.add(orgSlug);
      return next;
    });
  };

  const toggleAllMultiOrgs = () => {
    if (submitting) return;
    if (allMultiSelected) setSelectedMultiOrgs(new Set());
    else setSelectedMultiOrgs(new Set(managedOrgs.map((o) => o.org!.trim())));
  };

  return {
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
  };
}
