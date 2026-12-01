import type { GitHubRepoDefaultConfigResponse, RootDomainEntity } from '../../../api';

export interface DefaultConfigTarget {
  org: string;
  repoName: string;
  currentDomain?: string | null;
}

export interface DefaultConfigModalProps {
  target: DefaultConfigTarget | null;
  rootDomains: RootDomainEntity[];
  onClose: () => void;
  onConfigured: (result: GitHubRepoDefaultConfigResponse) => void;
  onAuthFailure: (message: string) => void;
}
