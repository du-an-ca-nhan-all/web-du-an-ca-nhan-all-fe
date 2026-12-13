import type { GitHubTokenResponse } from '../../../api';
import type { ToastTone } from '../../../context/ToastContext';

export interface InviteOrgMemberModalProps {
  inviterToken: GitHubTokenResponse | null;
  allTokens: GitHubTokenResponse[];
  onClose: () => void;
  onInvited?: () => void;
  onAuthFailure: (message: string) => void;
}

export type TargetMode = 'token' | 'username';
export type OrgMode = 'single' | 'multiple';

export interface MultiInviteLogItem {
  org: string;
  status: 'success' | 'error';
  state?: string;
  role?: string;
  invitationUrl?: string;
  message?: string;
}

export interface InviteBatchState {
  total: number;
  completed: number;
  success: number;
  failed: number;
  stopped: boolean;
  items: MultiInviteLogItem[];
}

export type NotifyFn = (toast: {
  tone: ToastTone;
  title: string;
  description?: string;
}) => void;
