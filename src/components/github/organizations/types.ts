import type {
  GitHubOrganizationResponse,
  GitHubTokenResponse,
  OrganizationAccountRole,
  RepositoryEntity,
} from '../../../api';

export interface OrganizationsPanelProps {
  organizations: GitHubOrganizationResponse[];
  repositories: RepositoryEntity[];
  tokens: GitHubTokenResponse[];
  error: string | null;
  onRefreshOrganizations: () => void;
  onRefreshRepositories: () => void;
  onJumpToOrgRepos: (org: string) => void;
  onAuthFailure: (message: string) => void;
}

export interface SyncSummaryItem {
  org: string;
  status: 'success' | 'error';
  ownerAccountUsernames?: OrganizationAccountRole[];
  source?: string;
  message?: string;
  checkedTokensCount?: number;
}

export interface SyncSummaryState {
  scopeLabel: string;
  total: number;
  completed: number;
  success: number;
  failed: number;
  stopped: boolean;
  currentOrg?: string;
  items: SyncSummaryItem[];
}
