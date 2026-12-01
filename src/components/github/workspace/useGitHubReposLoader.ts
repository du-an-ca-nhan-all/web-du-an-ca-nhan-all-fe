import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type RepositoryEntity,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { isAuthApiError } from '../../../utils/github';

interface UseGitHubReposLoaderOptions {
  selectedOrgFilter: string;
  onAuthFailure: (message: string) => void;
}

function upsertRepositoryEntry(
  byKey: Map<string, RepositoryEntity>,
  item: RepositoryEntity,
  fallbackOrg: string
) {
  const org = (item.org || fallbackOrg).trim();
  const rName = (
    item.repoName ||
    (item.fullRepository?.includes('/')
      ? item.fullRepository.split('/')[1]
      : item.fullRepository) ||
    ''
  ).trim();
  const fullRepository = (
    item.fullRepository || (org && rName ? `${org}/${rName}` : '')
  ).trim();
  if (!fullRepository) return;

  const key = fullRepository.toLowerCase();
  const existing = byKey.get(key);
  if (!existing) {
    byKey.set(key, {
      id: item.id,
      org: org || fullRepository.split('/')[0] || '',
      repoName: rName || fullRepository,
      fullRepository,
      domain: item.domain ?? undefined,
      createdAt: item.createdAt,
    });
    return;
  }

  byKey.set(key, {
    id: existing.id ?? item.id,
    org: existing.org || org,
    repoName: existing.repoName || rName,
    fullRepository: existing.fullRepository || fullRepository,
    domain: existing.domain || item.domain || undefined,
    createdAt: existing.createdAt || item.createdAt,
  });
}

function sortRepositories(entries: RepositoryEntity[]): RepositoryEntity[] {
  return entries.sort((a, b) => {
    const idDiff = (b.id ?? -1) - (a.id ?? -1);
    if (idDiff !== 0) return idDiff;
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });
}

export function useGitHubReposLoader({
  selectedOrgFilter,
  onAuthFailure,
}: UseGitHubReposLoaderOptions) {
  const { serverConfig } = useAuth();
  const { v1, test } = useBackendClient();

  const [repos, setRepos] = useState<RepositoryEntity[]>([]);
  const [reposLoading, setReposLoading] = useState(false);
  const [reposError, setReposError] = useState<string | null>(null);
  const repoLoadSeqRef = useRef(0);

  const loadRepos = useCallback(
    async (orgName: string) => {
      const cleanOrg = orgName.trim();
      const scope: 'org' | 'all' = cleanOrg ? 'org' : 'all';

      const seq = ++repoLoadSeqRef.current;
      setReposLoading(true);
      setReposError(null);

      const orgReposPromise: Promise<RepositoryEntity[]> =
        scope === 'org'
          ? executeApi(
              v1.getRepositoriesByOrg({ org: encodeURIComponent(cleanOrg) }),
              serverConfig.useProxy
            )
          : Promise.resolve([]);

      const [orgReposRes, allDbReposRes, configuredSlugsRes] = await Promise.allSettled([
        orgReposPromise,
        executeApi(test.getRepositories1(), serverConfig.useProxy),
        executeApi(v1.getRepositories(), serverConfig.useProxy),
      ]);

      if (seq !== repoLoadSeqRef.current) return;

      for (const res of [orgReposRes, allDbReposRes, configuredSlugsRes]) {
        if (res.status === 'rejected' && isAuthApiError(res.reason)) {
          onAuthFailure(res.reason.message);
          setReposLoading(false);
          return;
        }
      }

      const byKey = new Map<string, RepositoryEntity>();
      const fallbackOrg = scope === 'org' ? cleanOrg : '';
      const upsert = (item: RepositoryEntity) => upsertRepositoryEntry(byKey, item, fallbackOrg);

      if (
        scope === 'org' &&
        orgReposRes.status === 'fulfilled' &&
        Array.isArray(orgReposRes.value)
      ) {
        orgReposRes.value.forEach(upsert);
      }

      if (allDbReposRes.status === 'fulfilled' && Array.isArray(allDbReposRes.value)) {
        const filtered =
          scope === 'org'
            ? allDbReposRes.value.filter(
                (item) => (item.org || '').trim().toLowerCase() === cleanOrg.toLowerCase()
              )
            : allDbReposRes.value;
        filtered.forEach(upsert);
      }

      if (configuredSlugsRes.status === 'fulfilled' && Array.isArray(configuredSlugsRes.value)) {
        const prefix = `${cleanOrg.toLowerCase()}/`;
        const slugs =
          scope === 'org'
            ? configuredSlugsRes.value.filter(
                (slug) => typeof slug === 'string' && slug.trim().toLowerCase().startsWith(prefix)
              )
            : configuredSlugsRes.value.filter(
                (slug) => typeof slug === 'string' && slug.includes('/')
              );
        slugs.forEach((slug) => {
          const cleanSlug = slug.trim();
          const [orgPart, ...rest] = cleanSlug.split('/');
          upsert({
            org: orgPart.trim(),
            repoName: rest.join('/').trim(),
            fullRepository: `${orgPart.trim()}/${rest.join('/').trim()}`,
          });
        });
      }

      const allFailed =
        (scope === 'org' ? orgReposRes.status === 'rejected' : true) &&
        allDbReposRes.status === 'rejected' &&
        configuredSlugsRes.status === 'rejected';

      if (allFailed) {
        const reason =
          scope === 'org' && orgReposRes.status === 'rejected'
            ? orgReposRes.reason
            : allDbReposRes.status === 'rejected'
              ? allDbReposRes.reason
              : configuredSlugsRes.status === 'rejected'
                ? configuredSlugsRes.reason
                : null;
        setReposError(
          reason instanceof ApiClientError
            ? reason.message
            : scope === 'org'
              ? `Không thể tải danh sách repository của organization "${cleanOrg}".`
              : 'Không thể tải danh sách toàn bộ repository.'
        );
        setRepos([]);
      } else {
        setRepos(sortRepositories(Array.from(byKey.values())));
      }

      setReposLoading(false);
    },
    [v1, test, serverConfig.useProxy, onAuthFailure]
  );

  useEffect(() => {
    void loadRepos(selectedOrgFilter);
  }, [selectedOrgFilter, loadRepos]);

  useEffect(
    () => () => {
      repoLoadSeqRef.current += 1;
    },
    []
  );

  return {
    repos,
    reposLoading,
    reposError,
    loadRepos,
  };
}
