import { useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import type {
  GitHubOrganizationResponse,
  GitHubPullRepoDomainResponse,
  GitHubRepoDomainStatsResponse,
  RepositoryEntity,
} from '../../api';
import { useCopyFeedback } from '../../hooks/useCopyFeedback';
import type { DefaultConfigTarget } from './DefaultConfigModal';
import { DeleteConfirmModal } from './existence/DeleteConfirmModal';
import { ExistenceCheckBanner } from './existence/ExistenceCheckBanner';
import {
  isConfirmedDeleted,
  isConfirmedFlagged,
  normalizeExistenceStatus,
  type ExistenceFilter,
} from './existence/existenceStatus';
import { MissingDomainCallout } from './repositories/MissingDomainCallout';
import { PullSummaryCard } from './repositories/PullSummaryCard';
import { RepositoriesTable } from './repositories/RepositoriesTable';
import { RepositoriesToolbar, type DomainFilter } from './repositories/RepositoriesToolbar';
import { useRepoDelete } from './repositories/useRepoDelete';
import { useRepoExistenceCheck } from './repositories/useRepoExistenceCheck';

interface RepositoriesPanelProps {
  organizations: GitHubOrganizationResponse[];
  repos: RepositoryEntity[];
  repoStats: GitHubRepoDomainStatsResponse | null;
  loading: boolean;
  error: string | null;
  selectedOrgFilter: string;
  onSelectedOrgFilterChange: (org: string) => void;
  domainFilter: DomainFilter;
  onDomainFilterChange: (filter: DomainFilter) => void;
  pullingOrg: boolean;
  pullingRepoKey: string | null;
  pullSummary: {
    scopeLabel: string;
    items: GitHubPullRepoDomainResponse[];
  } | null;
  onDismissPullSummary: () => void;
  onRefresh: () => void;
  onAuthFailure: (message: string) => void;
  onOpenForkModal: () => void;
  onOpenDefaultConfig: (target: DefaultConfigTarget) => void;
  onOpenBatchDefaultConfig: () => void;
  onPullOrgDomains: (org: string) => void;
  onPullSingleRepoDomain: (org: string, repoName: string) => void;
}

export function RepositoriesPanel({
  organizations,
  repos,
  repoStats,
  loading,
  error,
  selectedOrgFilter,
  onSelectedOrgFilterChange,
  domainFilter,
  onDomainFilterChange,
  pullingOrg,
  pullingRepoKey,
  pullSummary,
  onDismissPullSummary,
  onRefresh,
  onAuthFailure,
  onOpenForkModal,
  onOpenDefaultConfig,
  onOpenBatchDefaultConfig,
  onPullOrgDomains,
  onPullSingleRepoDomain,
}: RepositoriesPanelProps) {
  const [search, setSearch] = useState('');
  const [existenceFilter, setExistenceFilter] = useState<ExistenceFilter>('all');
  const [actionError, setActionError] = useState<string | null>(null);
  const { copiedKey, copyText } = useCopyFeedback();

  const {
    checkingBatch,
    stoppingCheck,
    checkingRepoKey,
    checkSummary,
    setCheckSummary,
    handleStopRepoCheck,
    handleCheckSingleRepo,
    handleCheckBatchRepos,
  } = useRepoExistenceCheck({
    onRefresh,
    onAuthFailure,
    setActionError,
  });

  const {
    deleteTarget,
    deletingRepo,
    requestDeleteSingleRepo,
    requestDeleteReposByStatus,
    cancelDeleteRepo,
    confirmDeleteRepo,
  } = useRepoDelete({
    selectedOrgFilter,
    onRefresh,
    onAuthFailure,
    setActionError,
  });

  const noDomainCount =
    repoStats?.withoutDomainCount ?? repos.filter((r) => !r.domain?.trim()).length;
  const totalCount = repoStats?.totalCount ?? repos.length;
  const withDomainCount =
    repoStats?.withDomainCount ?? Math.max(0, totalCount - noDomainCount);
  const normalizedSearch = search.trim().toLowerCase();

  const { deletedRepos, flaggedRepos } = useMemo(
    () => ({
      deletedRepos: repos.filter((r) => isConfirmedDeleted(r.existenceStatus)),
      flaggedRepos: repos.filter((r) => isConfirmedFlagged(r.existenceStatus)),
    }),
    [repos]
  );

  const visibleRepos = useMemo(
    () =>
      repos.filter((r) => {
        const hasDomain = Boolean(r.domain?.trim());
        if ((domainFilter === 'with_domain' && !hasDomain) || (domainFilter === 'no_domain' && hasDomain)) return false;
        if (existenceFilter !== 'all' && normalizeExistenceStatus(r.existenceStatus) !== existenceFilter) return false;
        if (!normalizedSearch) return true;
        const haystack =
          `${r.id ?? ''} ${r.org ?? ''} ${r.repoName ?? ''} ${r.fullRepository ?? ''} ${r.domain ?? ''} ${r.existenceMessage ?? ''}`.toLowerCase();
        return haystack.includes(normalizedSearch);
      }),
    [repos, domainFilter, existenceFilter, normalizedSearch]
  );

  const scopeLabel = selectedOrgFilter
    ? `Organization ${selectedOrgFilter}`
    : 'Tất cả Organization';

  return (
    <div className="space-y-4">
      {!loading && (
        <MissingDomainCallout
          noDomainCount={noDomainCount}
          onOpenBatchDefaultConfig={onOpenBatchDefaultConfig}
        />
      )}

      {checkSummary && (
        <ExistenceCheckBanner
          summary={checkSummary}
          checking={checkingBatch}
          stopping={stoppingCheck}
          onStop={handleStopRepoCheck}
          onDismiss={() => setCheckSummary(null)}
        />
      )}

      {pullSummary && (
        <PullSummaryCard pullSummary={pullSummary} onDismiss={onDismissPullSummary} />
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
        <RepositoriesToolbar
          search={search}
          onSearchChange={setSearch}
          organizations={organizations}
          selectedOrgFilter={selectedOrgFilter}
          onSelectedOrgFilterChange={onSelectedOrgFilterChange}
          domainFilter={domainFilter}
          onDomainFilterChange={onDomainFilterChange}
          existenceFilter={existenceFilter}
          onExistenceFilterChange={setExistenceFilter}
          totalCount={totalCount}
          withDomainCount={withDomainCount}
          noDomainCount={noDomainCount}
          deletedReposCount={deletedRepos.length}
          flaggedReposCount={flaggedRepos.length}
          visibleCount={visibleRepos.length}
          loading={loading}
          pullingOrg={pullingOrg}
          checkingBatch={checkingBatch}
          stoppingCheck={stoppingCheck}
          checkingRepoKey={checkingRepoKey}
          checkSummary={checkSummary}
          onCheckBatchRepos={() =>
            void handleCheckBatchRepos(
              visibleRepos,
              selectedOrgFilter,
              `${visibleRepos.length} Repository (${scopeLabel})`
            )
          }
          onStopBatchCheck={handleStopRepoCheck}
          onDeleteAllDeletedRepos={() =>
            requestDeleteReposByStatus(deletedRepos, scopeLabel, 'DELETED')
          }
          onDeleteAllFlaggedRepos={() =>
            requestDeleteReposByStatus(flaggedRepos, scopeLabel, 'FLAGGED')
          }
          onPullOrgDomains={onPullOrgDomains}
          onRefresh={onRefresh}
          onOpenForkModal={onOpenForkModal}
        />

        {(error || actionError) && (
          <div
            role="alert"
            className="mx-5 my-4 flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{actionError || error}</span>
          </div>
        )}

        <RepositoriesTable
          repos={repos}
          totalCount={totalCount}
          visibleRepos={visibleRepos}
          loading={loading}
          selectedOrgFilter={selectedOrgFilter}
          domainFilter={domainFilter}
          hasSearch={Boolean(normalizedSearch) || existenceFilter !== 'all'}
          pullingRepoKey={pullingRepoKey}
          checkingBatch={checkingBatch}
          checkingRepoKey={checkingRepoKey}
          copiedKey={copiedKey}
          onCopyText={(value) => {
            void copyText(value);
          }}
          onShowAllDomains={() => onDomainFilterChange('all')}
          onOpenForkModal={onOpenForkModal}
          onOpenDefaultConfig={onOpenDefaultConfig}
          onPullSingleRepoDomain={onPullSingleRepoDomain}
          onCheckSingleRepo={(org, repoName) => void handleCheckSingleRepo(org, repoName)}
          onRequestDeleteRepo={requestDeleteSingleRepo}
        />
      </section>

      <DeleteConfirmModal
        target={deleteTarget}
        deleting={deletingRepo}
        onCancel={cancelDeleteRepo}
        onConfirm={() => void confirmDeleteRepo()}
      />
    </div>
  );
}
