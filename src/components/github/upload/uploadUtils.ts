import type { GitHubUploadResponse, RepositoryEntity } from '../../../api';
import type { UploadedHistoryEntry, UploadRepoOption } from './types';

export const HISTORY_STORAGE_KEY = 'sac_github_upload_history';
export const MAX_HISTORY_ITEMS = 25;

export function loadUploadHistory(): UploadedHistoryEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn('[UploadHistory] Unable to read upload history from localStorage:', err);
    return [];
  }
}

export function saveUploadHistory(items: UploadedHistoryEntry[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify(items.slice(0, MAX_HISTORY_ITEMS))
    );
  } catch (err) {
    console.warn('[UploadHistory] Unable to save upload history to localStorage:', err);
  }
}

export function isImageMimeOrName(mime?: string, name?: string): boolean {
  if (mime && mime.startsWith('image/')) return true;
  if (!name) return false;
  return /\.(png|jpe?g|gif|webp|avif|svg|bmp|ico)$/i.test(name);
}

export function getPrimaryAccessUrl(response: GitHubUploadResponse): string | null {
  return (
    response.content?.domain_url ||
    response.content?.download_url ||
    response.content?.html_url ||
    null
  );
}

export function buildRepoOptions(
  repos: RepositoryEntity[],
  activeOrg: string
): UploadRepoOption[] {
  return repos
    .map((repo) => {
      const slug =
        repo.fullRepository ||
        (repo.org && repo.repoName
          ? `${repo.org}/${repo.repoName}`
          : activeOrg && repo.repoName
            ? `${activeOrg}/${repo.repoName}`
            : '');
      return {
        slug,
        domain: repo.domain?.trim() || '',
      };
    })
    .filter((item) => item.slug.length > 0);
}
