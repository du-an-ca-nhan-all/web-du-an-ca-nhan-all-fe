import { ApiClientError } from '../api';

export function buildGitHubRepoUrl(slug: string): string {
  const clean = slug.trim().replace(/^\/+|\/+$/g, '');
  return `https://github.com/${clean}`;
}

export function buildGitHubOrgUrl(org: string): string {
  const clean = org.trim().replace(/^\/+|\/+$/g, '');
  return `https://github.com/${clean}`;
}

export function buildDomainHref(rawDomain?: string | null): string | null {
  const trimmed = rawDomain?.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return null;
  return `https://${trimmed}`;
}

export function isAuthApiError(err: unknown): err is ApiClientError {
  return err instanceof ApiClientError && (err.status === 401 || err.status === 403);
}
