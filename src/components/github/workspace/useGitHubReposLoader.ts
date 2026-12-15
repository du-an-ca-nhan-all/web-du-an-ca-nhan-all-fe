import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ApiClientError,
  executeApi,
  fetchGitHubRepositoriesWithoutDomain,
  fetchGitHubRepositoryDomainStats,
  useBackendClient,
  type GitHubRepoDomainStatsResponse,
  type RepositoryEntity,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { isAuthApiError } from '../../../utils/github';
import type { GitHubDomainFilter, GitHubSubTab } from '../../../utils/router';
import {
  mergeNormalizedRepos,
  sortRepositories,
  upsertRepositoryEntry,
} from './repoListMerge';

interface UseGitHubReposLoaderOptions {
  activeTab: GitHubSubTab;
  selectedOrgFilter: string;
  domainFilter: GitHubDomainFilter;
  onAuthFailure: (message: string) => void;
}

export function useGitHubReposLoader({
  activeTab,
  selectedOrgFilter,
  domainFilter,
  onAuthFailure,
}: UseGitHubReposLoaderOptions) {
  const { serverConfig } = useAuth();
  const { http, v1, test } = useBackendClient();

  const [repos, setRepos] = useState<RepositoryEntity[]>([]);
  const [repoStats, setRepoStats] = useState<GitHubRepoDomainStatsResponse | null>(null);
  const [reposLoading, setReposLoading] = useState(false);
  const [reposError, setReposError] = useState<string | null>(null);
  const repoLoadSeqRef = useRef(0);

  const loadRepos = useCallback(
    async (
      orgName = selectedOrgFilter,
      nextDomainFilter: GitHubDomainFilter = domainFilter,
      nextActiveTab: GitHubSubTab = activeTab
    ) => {
      const cleanOrg = orgName.trim();
      const seq = ++repoLoadSeqRef.current;
      const statsOnly =
        nextActiveTab === 'organizations' || nextActiveTab === 'root-domains';
      const loadOnlyWithoutDomain =
        nextActiveTab === 'repositories' && nextDomainFilter === 'no_domain';
      const loadSingleOrgOnly =
        nextActiveTab === 'repositories' &&
        nextDomainFilter !== 'no_domain' &&
        Boolean(cleanOrg);

      setReposLoading(!statsOnly);
      setReposError(null);

      const statsPromise = executeApi(
        fetchGitHubRepositoryDomainStats(http, statsOnly ? '' : cleanOrg),
        serverConfig.useProxy
      );

      if (statsOnly) {
        try {
          const stats = await statsPromise;
          if (seq === repoLoadSeqRef.current) setRepoStats(stats);
        } catch (err) {
          if (isAuthApiError(err)) onAuthFailure(err.message);
        }
        return;
      }

      if (loadOnlyWithoutDomain) {
        const [withoutDomainRes, statsRes] = await Promise.allSettled([
          executeApi(
            fetchGitHubRepositoriesWithoutDomain(http, cleanOrg),
            serverConfig.useProxy
          ),
          statsPromise,
        ]);
        if (seq !== repoLoadSeqRef.current) return;

        for (const res of [withoutDomainRes, statsRes]) {
          if (res.status === 'rejected' && isAuthApiError(res.reason)) {
            onAuthFailure(res.reason.message);
            setReposLoading(false);
            return;
          }
        }
        if (statsRes.status === 'fulfilled') setRepoStats(statsRes.value);
        if (withoutDomainRes.status === 'fulfilled') {
          const list = Array.isArray(withoutDomainRes.value) ? withoutDomainRes.value : [];
          setRepos(mergeNormalizedRepos(list, cleanOrg));
        } else {
          setReposError(
            withoutDomainRes.reason instanceof ApiClientError
              ? withoutDomainRes.reason.message
              : 'Không thể tải danh sách repository chưa cấu hình domain CDN.'
          );
          setRepos([]);
        }
        setReposLoading(false);
        return;
      }

      if (loadSingleOrgOnly) {
        const [orgReposRes, statsRes] = await Promise.allSettled([
          executeApi(
            v1.getRepositoriesByOrg({ org: encodeURIComponent(cleanOrg) }),
            serverConfig.useProxy
          ),
          statsPromise,
        ]);
        if (seq !== repoLoadSeqRef.current) return;

        for (const res of [orgReposRes, statsRes]) {
          if (res.status === 'rejected' && isAuthApiError(res.reason)) {
            onAuthFailure(res.reason.message);
            setReposLoading(false);
            return;
          }
        }
        if (statsRes.status === 'fulfilled') setRepoStats(statsRes.value);
        if (orgReposRes.status === 'fulfilled') {
          const list = Array.isArray(orgReposRes.value) ? orgReposRes.value : [];
          setRepos(mergeNormalizedRepos(list, cleanOrg));
        } else {
          setReposError(
            orgReposRes.reason instanceof ApiClientError
              ? orgReposRes.reason.message
              : `Không thể tải danh sách repository của organization "${cleanOrg}".`
          );
          setRepos([]);
        }
        setReposLoading(false);
        return;
      }

      const [allDbReposRes, configuredSlugsRes, statsRes] = await Promise.allSettled([
        executeApi(test.getRepositories1(), serverConfig.useProxy),
        executeApi(v1.getRepositories(), serverConfig.useProxy),
        statsPromise,
      ]);
      if (seq !== repoLoadSeqRef.current) return;

      for (const res of [allDbReposRes, configuredSlugsRes, statsRes]) {
        if (res.status === 'rejected' && isAuthApiError(res.reason)) {
          onAuthFailure(res.reason.message);
          setReposLoading(false);
          return;
        }
      }
      if (statsRes.status === 'fulfilled') setRepoStats(statsRes.value);

      const byKey = new Map<string, RepositoryEntity>();
      const upsert = (item: RepositoryEntity) => upsertRepositoryEntry(byKey, item, '');
      if (allDbReposRes.status === 'fulfilled' && Array.isArray(allDbReposRes.value)) {
        allDbReposRes.value.forEach(upsert);
      }
      if (configuredSlugsRes.status === 'fulfilled' && Array.isArray(configuredSlugsRes.value)) {
        configuredSlugsRes.value
          .filter((slug) => typeof slug === 'string' && slug.includes('/'))
          .forEach((slug) => {
            const [orgPart, ...rest] = slug.trim().split('/');
            upsert({
              org: orgPart.trim(),
              repoName: rest.join('/').trim(),
              fullRepository: `${orgPart.trim()}/${rest.join('/').trim()}`,
            });
          });
      }

      if (allDbReposRes.status === 'rejected' && configuredSlugsRes.status === 'rejected') {
        const reason = allDbReposRes.reason ?? configuredSlugsRes.reason;
        setReposError(
          reason instanceof ApiClientError
            ? reason.message
            : 'Không thể tải danh sách toàn bộ repository.'
        );
        setRepos([]);
      } else {
        setRepos(sortRepositories(Array.from(byKey.values())));
      }
      setReposLoading(false);
    },
    [http, v1, test, serverConfig.useProxy, onAuthFailure, selectedOrgFilter, domainFilter, activeTab]
  );

  useEffect(() => {
    void loadRepos(selectedOrgFilter, domainFilter, activeTab);
  }, [selectedOrgFilter, domainFilter, activeTab, loadRepos]);

  useEffect(() => () => { repoLoadSeqRef.current += 1; }, []);

  return { repos, repoStats, reposLoading, reposError, loadRepos };
}
