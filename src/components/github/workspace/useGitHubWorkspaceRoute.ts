import { useCallback } from 'react';
import {
  buildAppUrl,
  useAppRoute,
  type GitHubDomainFilter,
  type GitHubSubTab,
} from '../../../utils/router';

export function useGitHubWorkspaceRoute() {
  const { route, navigate } = useAppRoute();

  const activeTab: GitHubSubTab = route.githubTab;
  const selectedOrgFilter = route.githubOrg; // '' = all orgs
  const domainFilter: GitHubDomainFilter = route.githubDomainFilter;
  const superTokenOnly = route.githubSuperTokenOnly;

  const setActiveTab = useCallback(
    (tab: GitHubSubTab) => {
      navigate(buildAppUrl({ moduleId: 'github-upload', githubTab: tab }));
    },
    [navigate]
  );

  const setSelectedOrgFilter = useCallback(
    (org: string) => {
      navigate(
        buildAppUrl({
          moduleId: 'github-upload',
          githubTab: 'repositories',
          githubOrg: org,
          githubDomainFilter: domainFilter,
        }),
        { replace: true }
      );
    },
    [navigate, domainFilter]
  );

  const setDomainFilter = useCallback(
    (nextDomainFilter: GitHubDomainFilter) => {
      navigate(
        buildAppUrl({
          moduleId: 'github-upload',
          githubTab: 'repositories',
          githubOrg: selectedOrgFilter,
          githubDomainFilter: nextDomainFilter,
        }),
        { replace: true }
      );
    },
    [navigate, selectedOrgFilter]
  );

  const setSuperTokenOnly = useCallback(
    (nextSuperOnly: boolean) => {
      navigate(
        buildAppUrl({
          moduleId: 'github-upload',
          githubTab: 'tokens',
          githubSuperTokenOnly: nextSuperOnly,
        }),
        { replace: true }
      );
    },
    [navigate]
  );

  const jumpToOrgRepos = useCallback(
    (org: string) => {
      navigate(
        buildAppUrl({
          moduleId: 'github-upload',
          githubTab: 'repositories',
          githubOrg: org,
          githubDomainFilter: 'all',
        })
      );
    },
    [navigate]
  );

  const selectRepositoriesAllDomains = useCallback(() => {
    navigate(
      buildAppUrl({
        moduleId: 'github-upload',
        githubTab: 'repositories',
        githubOrg: selectedOrgFilter,
        githubDomainFilter: 'all',
      })
    );
  }, [navigate, selectedOrgFilter]);

  return {
    activeTab,
    selectedOrgFilter,
    domainFilter,
    superTokenOnly,
    setActiveTab,
    setSelectedOrgFilter,
    setDomainFilter,
    setSuperTokenOnly,
    jumpToOrgRepos,
    selectRepositoriesAllDomains,
  };
}
