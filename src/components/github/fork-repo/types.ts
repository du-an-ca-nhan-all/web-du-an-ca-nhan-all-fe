import type { GitHubCreateRepoResponse, OrganizationEntity } from '../../../api';

export const SOURCE_REPO_PRESETS = [
  'https://github.com/apache/kafka',
  'https://github.com/thanhlv-com/dev-support',
  'https://github.com/jtleek/datasharing',
  'https://github.com/ultraworkers/claw-code',
] as const;

export const RANDOM_SOURCE_REPO = '__random__';
export const DEFAULT_SOURCE_REPO = RANDOM_SOURCE_REPO;
export const DEFAULT_BRANCH_ONLY = true;
export const REPO_NAME_PATTERN = /^[a-zA-Z0-9_.-]+$/;
export const MAX_BATCH_FORK_COUNT = 500;
export const QUICK_COUNTS = [1, 3, 5, 10] as const;

export interface BatchForkLogItem {
  index: number;
  name: string;
  fullRepository?: string;
  htmlUrl?: string;
  sourceRepo?: string;
  status: 'success' | 'error';
  message?: string;
}

export interface ForkBatchState {
  total: number;
  completed: number;
  success: number;
  failed: number;
  stopped: boolean;
  items: BatchForkLogItem[];
}

export interface LastCreatedRepoInfo {
  result: GitHubCreateRepoResponse;
  generatedNameUsed: boolean;
  submittedName: string;
}

export interface ForkRepoModalProps {
  open: boolean;
  organizations: OrganizationEntity[];
  defaultOrg: string;
  orgsError: string | null;
  onClose: () => void;
  onCreated: (info: LastCreatedRepoInfo, targetOrg: string) => void;
  onOpenDefaultConfig: (org: string, repoName: string, currentDomain?: string | null) => void;
  onAuthFailure: (message: string) => void;
}
