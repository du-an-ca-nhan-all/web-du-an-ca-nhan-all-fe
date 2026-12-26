import {
  CloudDownload, Flag, Loader2, Plus, RefreshCw, Search, ShieldCheck, Square, Trash2, X,
} from 'lucide-react';
import type { GitHubOrganizationResponse } from '../../../api';
import { type ExistenceFilter } from '../existence/existenceStatus';
import { ExistenceFilterPills } from '../existence/ExistenceFilterPills';
import type { ExistenceCheckBannerState } from '../existence/ExistenceCheckBanner';

export type DomainFilter = 'all' | 'with_domain' | 'no_domain';

interface RepositoriesToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  organizations: GitHubOrganizationResponse[];
  selectedOrgFilter: string;
  onSelectedOrgFilterChange: (org: string) => void;
  domainFilter: DomainFilter;
  onDomainFilterChange: (filter: DomainFilter) => void;
  existenceFilter: ExistenceFilter;
  onExistenceFilterChange: (filter: ExistenceFilter) => void;
  totalCount: number;
  withDomainCount: number;
  noDomainCount: number;
  deletedReposCount: number;
  flaggedReposCount: number;
  visibleCount: number;
  loading: boolean;
  pullingOrg: boolean;
  checkingBatch: boolean;
  stoppingCheck: boolean;
  checkingRepoKey: string | null;
  checkSummary: ExistenceCheckBannerState | null;
  onCheckBatchRepos: () => void;
  onStopBatchCheck: () => void;
  onDeleteAllDeletedRepos: () => void;
  onDeleteAllFlaggedRepos: () => void;
  onPullOrgDomains: (org: string) => void;
  onRefresh: () => void;
  onOpenForkModal: () => void;
}

export function RepositoriesToolbar({
  search,
  onSearchChange,
  organizations,
  selectedOrgFilter,
  onSelectedOrgFilterChange,
  domainFilter,
  onDomainFilterChange,
  existenceFilter,
  onExistenceFilterChange,
  totalCount,
  withDomainCount,
  noDomainCount,
  deletedReposCount,
  flaggedReposCount,
  visibleCount,
  loading,
  pullingOrg,
  checkingBatch,
  stoppingCheck,
  checkingRepoKey,
  checkSummary,
  onCheckBatchRepos,
  onStopBatchCheck,
  onDeleteAllDeletedRepos,
  onDeleteAllFlaggedRepos,
  onPullOrgDomains,
  onRefresh,
  onOpenForkModal,
}: RepositoriesToolbarProps) {
  const domainTabs = [
    { id: 'no_domain', label: `Chưa cấu hình domain CDN (${noDomainCount})` },
    { id: 'all', label: `Tất cả (${totalCount})` },
    { id: 'with_domain', label: `Đã có domain CDN (${withDomainCount})` },
  ] as const;

  return (
    <div className="flex flex-col gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm tên repo, organization, domain..."
              aria-label="Tìm kiếm repository"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#090D16] pl-8.5 pr-7 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-[#090D16] focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="cursor-pointer absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <select
            value={selectedOrgFilter}
            onChange={(e) => onSelectedOrgFilterChange(e.target.value)}
            aria-label="Lọc theo Organization"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-800 dark:text-slate-200 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 sm:max-w-[260px]"
          >
            <option value="">Tất cả Organization ({organizations.length})</option>
            {organizations.map((orgItem) => (
              <option key={orgItem.org} value={orgItem.org || ''}>
                {orgItem.org}
                {typeof orgItem.repoCount === 'number' ? ` (${orgItem.repoCount})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {checkingBatch ? (
            <button
              type="button"
              disabled={stoppingCheck}
              onClick={onStopBatchCheck}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/85 dark:bg-red-950/40 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              {stoppingCheck
                ? 'Đang dừng...'
                : `Dừng (${checkSummary?.completed ?? 0}/${checkSummary?.total ?? visibleCount})`}
            </button>
          ) : (
            <button
              type="button"
              onClick={onCheckBatchRepos}
              disabled={loading || Boolean(checkingRepoKey) || visibleCount === 0}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/75 dark:bg-emerald-950/35 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Kiểm tra tồn tại ({visibleCount})
            </button>
          )}

          {flaggedReposCount > 0 && (
            <button
              type="button"
              disabled={checkingBatch}
              onClick={onDeleteAllFlaggedRepos}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 px-3 py-2 text-xs font-medium text-white shadow-xs disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Flag className="h-3.5 w-3.5" />
              Xoá Repo bị gắn cờ ({flaggedReposCount})
            </button>
          )}

          {deletedReposCount > 0 && (
            <button
              type="button"
              disabled={checkingBatch}
              onClick={onDeleteAllDeletedRepos}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-700 px-3 py-2 text-xs font-medium text-white shadow-xs disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xoá Repo đã bị xoá ({deletedReposCount})
            </button>
          )}

          {selectedOrgFilter && (
            <button
              type="button"
              onClick={() => onPullOrgDomains(selectedOrgFilter)}
              disabled={pullingOrg}
              title={`Đồng bộ domain từ GitHub cho toàn bộ ${selectedOrgFilter}`}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {pullingOrg ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CloudDownload className="h-3.5 w-3.5" />
              )}
              <span>{pullingOrg ? 'Đang đồng bộ...' : 'Đồng bộ Org'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            title="Tải lại danh sách repository"
            aria-label="Tải lại danh sách repository"
            className="cursor-pointer inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onOpenForkModal}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Tạo Repo (Fork)
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1">
            {domainTabs.map((tab) => {
              const active = domainFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onDomainFilterChange(tab.id)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <ExistenceFilterPills
            value={existenceFilter}
            deletedCount={deletedReposCount}
            flaggedCount={flaggedReposCount}
            onChange={onExistenceFilterChange}
          />
        </div>

        <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
          Hiển thị{' '}
          <strong className="font-mono text-slate-700 dark:text-slate-300">{visibleCount}</strong> /{' '}
          {totalCount} repository
        </span>
      </div>
    </div>
  );
}
