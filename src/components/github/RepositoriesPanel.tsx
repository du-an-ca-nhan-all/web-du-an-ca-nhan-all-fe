import { useState } from 'react';
import { AlertCircle, Sparkles, Zap } from 'lucide-react';
import type {
  GitHubOrganizationResponse,
  GitHubPullRepoDomainResponse,
  GitHubRepoDomainStatsResponse,
  RepositoryEntity,
} from '../../api';
import { useCopyFeedback } from '../../hooks/useCopyFeedback';
import type { DefaultConfigTarget } from './DefaultConfigModal';
import { PullSummaryCard } from './repositories/PullSummaryCard';
import { RepositoriesTable } from './repositories/RepositoriesTable';
import { RepositoriesToolbar, type DomainFilter } from './repositories/RepositoriesToolbar';

interface RepositoriesPanelProps {
  organizations: GitHubOrganizationResponse[];
  repos: RepositoryEntity[];
  repoStats: GitHubRepoDomainStatsResponse | null;
  loading: boolean;
  error: string | null;
  selectedOrgFilter: string; // '' = all orgs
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
  onOpenForkModal,
  onOpenDefaultConfig,
  onOpenBatchDefaultConfig,
  onPullOrgDomains,
  onPullSingleRepoDomain,
}: RepositoriesPanelProps) {
  const [search, setSearch] = useState('');
  const { copiedKey, copyText } = useCopyFeedback();

  const noDomainCount =
    repoStats?.withoutDomainCount ?? repos.filter((r) => !r.domain?.trim()).length;
  const totalCount = repoStats?.totalCount ?? repos.length;
  const withDomainCount =
    repoStats?.withDomainCount ?? Math.max(0, totalCount - noDomainCount);
  const normalizedSearch = search.trim().toLowerCase();

  const visibleRepos = repos.filter((r) => {
    const hasDomain = Boolean(r.domain?.trim());
    if (domainFilter === 'with_domain' && !hasDomain) return false;
    if (domainFilter === 'no_domain' && hasDomain) return false;
    if (normalizedSearch) {
      const haystack =
        `${r.id ?? ''} ${r.org ?? ''} ${r.repoName ?? ''} ${r.fullRepository ?? ''} ${r.domain ?? ''}`.toLowerCase();
      if (!haystack.includes(normalizedSearch)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Contextual smart callout when repos are missing domain */}
      {noDomainCount > 0 && !loading && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/75 dark:bg-amber-950/25 px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 shrink-0">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <p className="text-xs text-amber-950 dark:text-amber-200">
              Có <strong className="font-mono font-semibold tabular-nums">{noDomainCount}</strong>{' '}
              repository chưa gắn domain CDN. Bạn có thể cấu hình tự động hàng loạt chỉ với 1 bước.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenBatchDefaultConfig}
            className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-500 px-3.5 py-1.5 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Zap className="h-3.5 w-3.5" />
            Cấu hình nhanh ({noDomainCount})
          </button>
        </div>
      )}

      {/* Pull Domain Result Summary (dismissible) */}
      {pullSummary && (
        <PullSummaryCard pullSummary={pullSummary} onDismiss={onDismissPullSummary} />
      )}

      {/* Main Full-Width Repositories Card */}
      <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
        <RepositoriesToolbar
          search={search}
          onSearchChange={setSearch}
          organizations={organizations}
          selectedOrgFilter={selectedOrgFilter}
          onSelectedOrgFilterChange={onSelectedOrgFilterChange}
          domainFilter={domainFilter}
          onDomainFilterChange={onDomainFilterChange}
          totalCount={totalCount}
          withDomainCount={withDomainCount}
          noDomainCount={noDomainCount}
          visibleCount={visibleRepos.length}
          loading={loading}
          pullingOrg={pullingOrg}
          onPullOrgDomains={onPullOrgDomains}
          onRefresh={onRefresh}
          onOpenForkModal={onOpenForkModal}
        />

        {error && (
          <div
            role="alert"
            className="mx-5 my-4 flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <RepositoriesTable
          repos={repos}
          totalCount={totalCount}
          visibleRepos={visibleRepos}
          loading={loading}
          selectedOrgFilter={selectedOrgFilter}
          domainFilter={domainFilter}
          hasSearch={Boolean(normalizedSearch)}
          pullingRepoKey={pullingRepoKey}
          copiedKey={copiedKey}
          onCopyText={(value) => {
            void copyText(value);
          }}
          onShowAllDomains={() => onDomainFilterChange('all')}
          onOpenForkModal={onOpenForkModal}
          onOpenDefaultConfig={onOpenDefaultConfig}
          onPullSingleRepoDomain={onPullSingleRepoDomain}
        />
      </section>
    </div>
  );
}
