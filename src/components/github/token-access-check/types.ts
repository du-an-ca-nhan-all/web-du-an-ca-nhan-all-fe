import type {
  GitHubOrganizationResponse,
  GitHubTokenOrgAccessCheckResponse,
  GitHubTokenRepoAccessCheckResponse,
  GitHubTokenResponse,
  RepositoryEntity,
} from '../../../api';

export interface TokenAccessCheckCache {
  orgs: Record<string, GitHubTokenOrgAccessCheckResponse>;
  repos: Record<string, GitHubTokenRepoAccessCheckResponse>;
}

export interface TokenAccessCheckModalProps {
  token: GitHubTokenResponse | null;
  organizations: GitHubOrganizationResponse[];
  repositories: RepositoryEntity[];
  initialCache?: TokenAccessCheckCache | null;
  onCacheUpdated?: (tokenId: string, cache: TokenAccessCheckCache) => void;
  onOrganizationsUpdated?: () => void;
  onClose: () => void;
  onAuthFailure: (message: string) => void;
}

export type ResultTab = 'organizations' | 'repositories';
export type StatusFilter = 'all' | 'ok' | 'issues' | 'unchecked';
export type BatchMode = ResultTab | 'grant-orgs' | 'leave-orgs';

export type OrgResultsMap = Record<string, GitHubTokenOrgAccessCheckResponse>;
export type RepoResultsMap = Record<string, GitHubTokenRepoAccessCheckResponse>;

export interface BatchProgress {
  mode: BatchMode;
  completed: number;
  total: number;
  ok: number;
  issues: number;
}

export interface NormalizedOrgTarget {
  org: string;
  name: string;
  adminCount: number;
}

export interface NormalizedRepoTarget {
  key: string;
  org: string;
  repoName: string;
  fullRepository: string;
}

export interface AccessSummaryMetrics {
  checkedOrgCount: number;
  okOrgCount: number;
  issueOrgCount: number;
  checkedRepoCount: number;
  okRepoCount: number;
  issueRepoCount: number;
}
