import { useCallback, useState } from 'react';
import { BatchDefaultConfigModal } from './github/BatchDefaultConfigModal';
import { DefaultConfigModal, type DefaultConfigTarget } from './github/DefaultConfigModal';
import { ForkRepoModal } from './github/ForkRepoModal';
import { OrganizationsPanel } from './github/OrganizationsPanel';
import { RepositoriesPanel } from './github/RepositoriesPanel';
import { RootDomainsPanel } from './github/RootDomainsPanel';
import { TokensPanel } from './github/TokensPanel';
import { isProblemAccountStatus } from './github/tokens/tokenAccountStatus';
import { UploadFilePanel } from './github/UploadFilePanel';
import { GitHubOverviewStrip } from './github/workspace/GitHubOverviewStrip';
import { GitHubSubNav } from './github/workspace/GitHubSubNav';
import { useGitHubDomainPull } from './github/workspace/useGitHubDomainPull';
import { useGitHubReposLoader } from './github/workspace/useGitHubReposLoader';
import { useGitHubWorkspaceData } from './github/workspace/useGitHubWorkspaceData';
import { useGitHubWorkspaceRoute } from './github/workspace/useGitHubWorkspaceRoute';

interface GitHubUploadViewProps {
  onAuthFailure: (message: string) => void;
}

export function GitHubUploadView({ onAuthFailure }: GitHubUploadViewProps) {
  const {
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
  } = useGitHubWorkspaceRoute();

  // Modals
  const [forkModalOpen, setForkModalOpen] = useState(false);
  const [defaultConfigTarget, setDefaultConfigTarget] = useState<DefaultConfigTarget | null>(null);
  const [batchDefaultConfigOpen, setBatchDefaultConfigOpen] = useState(false);

  const {
    organizations,
    orgsError,
    loadOrganizations,
    rootDomains,
    rootDomainsLoading,
    rootDomainsError,
    loadRootDomains,
    tokens,
    tokensLoading,
    tokensError,
    loadTokens,
  } = useGitHubWorkspaceData({ superTokenOnly, onAuthFailure });

  const { repos, repoStats, reposLoading, reposError, loadRepos } = useGitHubReposLoader({
    activeTab,
    selectedOrgFilter,
    domainFilter,
    onAuthFailure,
  });

  const handleAfterPull = useCallback(() => {
    void loadRepos(selectedOrgFilter);
  }, [loadRepos, selectedOrgFilter]);

  const {
    pullingOrg,
    pullingRepoKey,
    pullSummary,
    dismissPullSummary,
    handlePullOrgDomains,
    handlePullSingleRepoDomain,
  } = useGitHubDomainPull({
    onAuthFailure,
    onAfterPull: handleAfterPull,
  });

  const totalReposCount = repoStats?.totalCount ?? repos.length;
  const noDomainCount =
    repoStats?.withoutDomainCount ?? repos.filter((r) => !r.domain?.trim()).length;
  const activeTokenCount = tokens.filter((t) => t.isActive).length;
  const problemTokenCount = tokens.filter((t) =>
    isProblemAccountStatus(t.accountStatus)
  ).length;
  const orgsWithAdminCount = organizations.filter((o) =>
    (o.ownerAccountUsernames ?? []).some(
      (m) => (m.role || '').trim().toLowerCase() === 'admin'
    )
  ).length;
  const defaultOrg = selectedOrgFilter || organizations[0]?.org || '';

  return (
    <div className="space-y-5">
      <GitHubOverviewStrip
        activeTab={activeTab}
        reposCount={totalReposCount}
        noDomainCount={noDomainCount}
        organizationsCount={organizations.length}
        orgsWithAdminCount={orgsWithAdminCount}
        rootDomainsCount={rootDomains.length}
        activeTokenCount={activeTokenCount}
        problemTokenCount={problemTokenCount}
        tokensCount={tokens.length}
        onSelectRepositories={selectRepositoriesAllDomains}
        onSelectTab={setActiveTab}
      />

      <GitHubSubNav
        activeTab={activeTab}
        reposCount={totalReposCount}
        organizationsCount={organizations.length}
        rootDomainsCount={rootDomains.length}
        tokensCount={tokens.length}
        onSelectTab={setActiveTab}
      />

      {activeTab === 'repositories' && (
        <RepositoriesPanel
          organizations={organizations}
          repos={repos}
          repoStats={repoStats}
          loading={reposLoading}
          error={reposError}
          selectedOrgFilter={selectedOrgFilter}
          onSelectedOrgFilterChange={setSelectedOrgFilter}
          domainFilter={domainFilter}
          onDomainFilterChange={setDomainFilter}
          pullingOrg={pullingOrg}
          pullingRepoKey={pullingRepoKey}
          pullSummary={pullSummary}
          onDismissPullSummary={dismissPullSummary}
          onRefresh={() => {
            void loadOrganizations();
            void loadRootDomains();
            void loadRepos(selectedOrgFilter);
          }}
          onAuthFailure={onAuthFailure}
          onOpenForkModal={() => setForkModalOpen(true)}
          onOpenDefaultConfig={(target) => setDefaultConfigTarget(target)}
          onOpenBatchDefaultConfig={() => setBatchDefaultConfigOpen(true)}
          onPullOrgDomains={(org) => void handlePullOrgDomains(org)}
          onPullSingleRepoDomain={(org, repoName) => void handlePullSingleRepoDomain(org, repoName)}
        />
      )}

      {activeTab === 'organizations' && (
        <OrganizationsPanel
          organizations={organizations}
          repositories={repos}
          tokens={tokens}
          error={orgsError}
          onRefreshOrganizations={() => void loadOrganizations()}
          onRefreshRepositories={() => void loadRepos(selectedOrgFilter)}
          onJumpToOrgRepos={jumpToOrgRepos}
          onAuthFailure={onAuthFailure}
        />
      )}

      {activeTab === 'upload' && (
        <UploadFilePanel
          repos={repos}
          activeOrg={defaultOrg}
          onAuthFailure={onAuthFailure}
        />
      )}

      {activeTab === 'root-domains' && (
        <RootDomainsPanel
          rootDomains={rootDomains}
          loading={rootDomainsLoading}
          error={rootDomainsError}
          onRefresh={() => void loadRootDomains()}
          onAuthFailure={onAuthFailure}
        />
      )}

      {activeTab === 'tokens' && (
        <TokensPanel
          tokens={tokens}
          organizations={organizations}
          repositories={repos}
          loading={tokensLoading}
          error={tokensError}
          superTokenOnly={superTokenOnly}
          onSuperTokenOnlyChange={setSuperTokenOnly}
          onRefresh={() => void loadTokens()}
          onOrganizationsImported={() => void loadOrganizations()}
          onAuthFailure={onAuthFailure}
        />
      )}

      <ForkRepoModal
        open={forkModalOpen}
        organizations={organizations}
        defaultOrg={defaultOrg}
        orgsError={orgsError}
        onClose={() => setForkModalOpen(false)}
        onCreated={(_info, targetOrg) => {
          void loadOrganizations();
          void loadRepos(selectedOrgFilter || (targetOrg ? '' : selectedOrgFilter));
        }}
        onOpenDefaultConfig={(org, repoName, currentDomain) =>
          setDefaultConfigTarget({ org, repoName, currentDomain })
        }
        onAuthFailure={onAuthFailure}
      />

      <DefaultConfigModal
        target={defaultConfigTarget}
        rootDomains={rootDomains}
        onClose={() => setDefaultConfigTarget(null)}
        onConfigured={() => void loadRepos(selectedOrgFilter)}
        onAuthFailure={onAuthFailure}
      />

      <BatchDefaultConfigModal
        open={batchDefaultConfigOpen}
        candidates={repos}
        fallbackOrg={defaultOrg}
        scopeLabel={
          selectedOrgFilter ? `Organization ${selectedOrgFilter}` : 'Tất cả Organization'
        }
        rootDomains={rootDomains}
        onClose={() => setBatchDefaultConfigOpen(false)}
        onProgressOrDone={() => void loadRepos(selectedOrgFilter)}
        onAuthFailure={onAuthFailure}
      />
    </div>
  );
}
