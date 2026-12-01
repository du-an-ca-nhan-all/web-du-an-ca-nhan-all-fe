import type { GitHubUploadResponse, RepositoryEntity } from '../../../api';

export interface UploadFilePanelProps {
  repos: RepositoryEntity[];
  activeOrg: string;
  onAuthFailure: (message: string) => void;
}

export interface UploadedHistoryEntry {
  id: string;
  uploadedAt: string;
  originalFileName: string;
  mimeType: string;
  fileSize: number;
  repositoryRequested?: string;
  response: GitHubUploadResponse;
}

export interface UploadRepoOption {
  slug: string;
  domain: string;
}

export interface UploadProgress {
  current: number;
  total: number;
}
