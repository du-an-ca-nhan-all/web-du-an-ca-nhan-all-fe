import { GitFork, Plus } from 'lucide-react';
import type { RepositoryEntity } from '../../../api';
import type { DefaultConfigTarget } from '../DefaultConfigModal';
import type { DomainFilter } from './RepositoriesToolbar';
import { RepositoryRow, resolveRepositoryIdentity } from './RepositoryRow';

interface RepositoriesTableProps {
  repos: RepositoryEntity[];
  totalCount: number;
  visibleRepos: RepositoryEntity[];
  loading: boolean;
  selectedOrgFilter: string;
  domainFilter: DomainFilter;
  hasSearch: boolean;
  pullingRepoKey: string | null;
  checkingBatch: boolean;
  checkingRepoKey: string | null;
  copiedKey: string | null;
  onCopyText: (value: string) => void;
  onShowAllDomains: () => void;
  onOpenForkModal: () => void;
  onOpenDefaultConfig: (target: DefaultConfigTarget) => void;
  onPullSingleRepoDomain: (org: string, repoName: string) => void;
  onCheckSingleRepo: (org: string, repoName: string) => void;
  onRequestDeleteRepo: (repo: RepositoryEntity) => void;
}

export function RepositoriesTable({
  repos,
  totalCount,
  visibleRepos,
  loading,
  selectedOrgFilter,
  domainFilter,
  hasSearch,
  pullingRepoKey,
  checkingBatch,
  checkingRepoKey,
  copiedKey,
  onCopyText,
  onShowAllDomains,
  onOpenForkModal,
  onOpenDefaultConfig,
  onPullSingleRepoDomain,
  onCheckSingleRepo,
  onRequestDeleteRepo,
}: RepositoriesTableProps) {
  const hasAnyRepoInScope = totalCount > 0 || repos.length > 0;
  const isAllConfiguredEmpty =
    hasAnyRepoInScope && domainFilter === 'no_domain' && !hasSearch;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <th className="py-3 pl-5 pr-4 whitespace-nowrap">Repository</th>
            <th className="py-3 px-4 whitespace-nowrap">Trạng thái GitHub</th>
            <th className="py-3 px-4 whitespace-nowrap">Domain CDN</th>
            <th className="py-3 px-4 whitespace-nowrap">Ngày tạo</th>
            <th className="py-3 pl-4 pr-5 text-right whitespace-nowrap">Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
          {loading && repos.length === 0 ? (
            Array.from({ length: 5 }).map((_, idx) => (
              <tr key={idx}>
                <td className="py-3.5 pl-5 pr-4">
                  <div className="h-4 w-44 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  <div className="mt-1.5 h-3 w-28 rounded bg-slate-200/60 dark:bg-slate-800/60 animate-pulse" />
                </td>
                <td className="py-3.5 px-4">
                  <div className="h-5 w-24 rounded-full bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                </td>
                <td className="py-3.5 px-4">
                  <div className="h-4 w-52 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                </td>
                <td className="py-3.5 px-4">
                  <div className="h-4 w-20 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                </td>
                <td className="py-3.5 pl-4 pr-5">
                  <div className="ml-auto h-7 w-32 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                </td>
              </tr>
            ))
          ) : visibleRepos.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-14 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400">
                  <GitFork className="h-5 w-5" />
                </div>
                <p className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {!hasAnyRepoInScope
                    ? 'Chưa có repository nào'
                    : isAllConfiguredEmpty
                      ? 'Tất cả repository đã được cấu hình domain CDN'
                      : 'Không tìm thấy repository phù hợp'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {!hasAnyRepoInScope
                    ? 'Nhấn "Tạo Repo (Fork)" để khởi tạo repository đầu tiên.'
                    : isAllConfiguredEmpty
                      ? 'Không còn repository nào thiếu domain CDN trong phạm vi đang chọn.'
                      : 'Thử xóa từ khóa tìm kiếm hoặc chuyển bộ lọc trạng thái.'}
                </p>
                {!hasAnyRepoInScope ? (
                  <button
                    type="button"
                    onClick={onOpenForkModal}
                    className="cursor-pointer mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs font-medium text-white transition-colors"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tạo Repo (Fork)
                  </button>
                ) : isAllConfiguredEmpty ? (
                  <button
                    type="button"
                    onClick={onShowAllDomains}
                    className="cursor-pointer mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors"
                  >
                    Xem tất cả repository ({totalCount})
                  </button>
                ) : null}
              </td>
            </tr>
          ) : (
            visibleRepos.map((repo, index) => {
              const { slug } = resolveRepositoryIdentity(repo, selectedOrgFilter);
              return (
                <RepositoryRow
                  key={repo.id ?? `${slug}-${index}`}
                  repo={repo}
                  selectedOrgFilter={selectedOrgFilter}
                  pullingRepoKey={pullingRepoKey}
                  checkingBatch={checkingBatch}
                  checkingRepoKey={checkingRepoKey}
                  copiedKey={copiedKey}
                  onCopyText={onCopyText}
                  onOpenDefaultConfig={onOpenDefaultConfig}
                  onPullSingleRepoDomain={onPullSingleRepoDomain}
                  onCheckSingleRepo={onCheckSingleRepo}
                  onRequestDeleteRepo={onRequestDeleteRepo}
                />
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
