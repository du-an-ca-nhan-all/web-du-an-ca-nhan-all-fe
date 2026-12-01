import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import {
  ApiClientError,
  type GitHubInviteOrgMemberRequest,
  type GitHubOrgInviteMemberResponse,
} from '../../../api';
import { isAuthApiError } from '../../../utils/github';
import type { AutoInviteBatchState, NotifyFn, TargetMode } from './types';

export type AutoInviteOrgFn = (
  orgSlug: string,
  payload: GitHubInviteOrgMemberRequest
) => Promise<GitHubOrgInviteMemberResponse>;

export function buildAutoInvitePayload(
  targetMode: TargetMode,
  targetTokenId: string,
  targetUsername: string
): { payload?: GitHubInviteOrgMemberRequest; error?: string } {
  if (targetMode === 'token') {
    if (!targetTokenId.trim()) {
      return { error: 'Vui lòng chọn token đích cần mời.' };
    }
    return { payload: { targetTokenId: targetTokenId.trim() } };
  }

  const cleanUser = targetUsername.trim().replace(/^@/, '');
  if (!cleanUser) {
    return { error: 'Vui lòng nhập GitHub username cần mời.' };
  }
  return { payload: { username: cleanUser } };
}

interface SingleAutoInviteParams {
  targetOrg: string;
  payload: GitHubInviteOrgMemberRequest;
  inviteOrg: AutoInviteOrgFn;
  mountedRef: MutableRefObject<boolean>;
  onInvited?: () => void;
  onAuthFailure: (message: string) => void;
  setSubmitting: (value: boolean) => void;
  setSingleResult: (result: GitHubOrgInviteMemberResponse | null) => void;
  setError: (message: string | null) => void;
  notify: NotifyFn;
}

export async function runSingleAutoInvite({
  targetOrg,
  payload,
  inviteOrg,
  mountedRef,
  onInvited,
  onAuthFailure,
  setSubmitting,
  setSingleResult,
  setError,
  notify,
}: SingleAutoInviteParams): Promise<void> {
  setSubmitting(true);
  try {
    const res = await inviteOrg(targetOrg, payload);
    if (!mountedRef.current) return;
    setSingleResult(res);
    notify({
      tone: 'success',
      title: `Đã gửi lời mời vào ${res.org || targetOrg}`,
      description:
        res.message ||
        `${res.username ? `@${res.username}` : 'User'} · Trạng thái: ${res.state || 'pending'}`,
    });
    onInvited?.();
  } catch (err) {
    if (isAuthApiError(err)) {
      onAuthFailure(err.message);
      return;
    }
    if (mountedRef.current) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : `Không thể gửi lời mời vào organization "${targetOrg}".`
      );
    }
  } finally {
    if (mountedRef.current) setSubmitting(false);
  }
}

interface BatchAutoInviteParams {
  targetOrgs: string[];
  payload: GitHubInviteOrgMemberRequest;
  inviteOrg: AutoInviteOrgFn;
  stopRef: MutableRefObject<boolean>;
  mountedRef: MutableRefObject<boolean>;
  onInvited?: () => void;
  onAuthFailure: (message: string) => void;
  setSubmitting: (value: boolean) => void;
  setStopping: (value: boolean) => void;
  setBatchState: Dispatch<SetStateAction<AutoInviteBatchState | null>>;
  notify: NotifyFn;
}

export async function runBatchAutoInvite({
  targetOrgs,
  payload,
  inviteOrg,
  stopRef,
  mountedRef,
  onInvited,
  onAuthFailure,
  setSubmitting,
  setStopping,
  setBatchState,
  notify,
}: BatchAutoInviteParams): Promise<void> {
  stopRef.current = false;
  setStopping(false);
  setSubmitting(true);
  setBatchState({
    total: targetOrgs.length,
    completed: 0,
    success: 0,
    failed: 0,
    stopped: false,
    items: [],
  });

  let okCount = 0;
  let errCount = 0;
  let stoppedEarly = false;

  for (let i = 0; i < targetOrgs.length; i++) {
    if (stopRef.current || !mountedRef.current) {
      stoppedEarly = true;
      break;
    }

    const orgSlug = targetOrgs[i];
    try {
      const res = await inviteOrg(orgSlug, payload);
      okCount += 1;
      if (mountedRef.current) {
        setBatchState((prev) =>
          prev
            ? {
                ...prev,
                completed: i + 1,
                success: prev.success + 1,
                items: [
                  {
                    org: res.org || orgSlug,
                    status: 'success',
                    state: res.state,
                    role: res.role,
                    invitationUrl: res.invitationUrl,
                    message: res.message,
                  },
                  ...prev.items,
                ],
              }
            : null
        );
      }
    } catch (err) {
      if (isAuthApiError(err)) {
        if (mountedRef.current) {
          setSubmitting(false);
          setStopping(false);
        }
        onAuthFailure(err.message);
        return;
      }
      errCount += 1;
      if (mountedRef.current) {
        setBatchState((prev) =>
          prev
            ? {
                ...prev,
                completed: i + 1,
                failed: prev.failed + 1,
                items: [
                  {
                    org: orgSlug,
                    status: 'error',
                    message:
                      err instanceof ApiClientError
                        ? err.message
                        : 'Không thể gửi lời mời vào org này.',
                  },
                  ...prev.items,
                ],
              }
            : null
        );
      }
    }
  }

  if (!mountedRef.current) return;
  setSubmitting(false);
  setStopping(false);
  setBatchState((prev) => (prev ? { ...prev, stopped: stoppedEarly } : null));

  notify({
    tone: errCount === 0 && !stoppedEarly ? 'success' : okCount > 0 ? 'info' : 'error',
    title: stoppedEarly
      ? `Đã dừng gửi lời mời (${okCount}/${targetOrgs.length} thành công)`
      : `Đã gửi lời mời tới ${okCount}/${targetOrgs.length} Organization`,
    description: errCount > 0 ? `Thành công: ${okCount} · Lỗi: ${errCount}` : undefined,
  });
  if (okCount > 0) onInvited?.();
}
