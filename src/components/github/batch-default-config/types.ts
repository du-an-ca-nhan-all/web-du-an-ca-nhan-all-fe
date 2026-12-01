import type { RepositoryEntity, RootDomainEntity } from '../../../api';

export interface BatchTargetRepo {
  key: string;
  org: string;
  repoName: string;
  fullRepository: string;
}

export type ItemStatus = 'pending' | 'running' | 'success' | 'error' | 'skipped';

export interface BatchItemResult {
  status: ItemStatus;
  domainUrl?: string;
  cname?: string;
  message?: string;
}

export interface BatchProgressStats {
  successCount: number;
  errorCount: number;
  skippedCount: number;
  doneCount: number;
  totalToProcess: number;
  progressPercent: number;
  runningTargetKey: string | null;
}

export interface BatchDefaultConfigModalProps {
  open: boolean;
  candidates: RepositoryEntity[];
  fallbackOrg: string;
  scopeLabel: string;
  rootDomains: RootDomainEntity[];
  onClose: () => void;
  onProgressOrDone: () => void;
  onAuthFailure: (message: string) => void;
}
