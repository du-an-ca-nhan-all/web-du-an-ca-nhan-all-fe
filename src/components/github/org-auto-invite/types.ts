import type { GitHubOrganizationResponse, GitHubTokenResponse } from '../../../api';
import type { ToastTone } from '../../../context/ToastContext';

export interface OrgAutoInviteModalProps {
  open: boolean;
  initialOrg: string | null;
  organizations: GitHubOrganizationResponse[];
  tokens: GitHubTokenResponse[];
  onClose: () => void;
  onInvited?: () => void;
  onAuthFailure: (message: string) => void;
}

export type TargetMode = 'token' | 'username';
export type OrgMode = 'single' | 'multiple';

export interface BatchInviteLogItem {
  org: string;
  status: 'success' | 'error';
  state?: string;
  role?: string;
  invitationUrl?: string;
  message?: string;
}

export interface AutoInviteBatchState {
  total: number;
  completed: number;
  success: number;
  failed: number;
  stopped: boolean;
  items: BatchInviteLogItem[];
}

export interface ValidOrganizationItem extends GitHubOrganizationResponse {
  slug: string;
  admins: string[];
}

export type NotifyFn = (toast: {
  tone: ToastTone;
  title: string;
  description?: string;
}) => void;

export function getOrgAdminUsernames(org: GitHubOrganizationResponse): string[] {
  const list = org.ownerAccountUsernames ?? [];
  return list
    .filter((m) => Boolean(m.accountUsername) && (m.role || '').trim().toLowerCase() === 'admin')
    .map((m) => m.accountUsername!.trim());
}
