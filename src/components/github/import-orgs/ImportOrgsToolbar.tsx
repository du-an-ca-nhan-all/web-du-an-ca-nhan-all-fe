import { RefreshCw, Search } from 'lucide-react';
import type { OrgImportFilter } from './useImportOrgs';

interface ImportOrgsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  filter: OrgImportFilter;
  onFilterChange: (nextFilter: OrgImportFilter) => void;
  totalCount: number;
  unimportedCount: number;
  importedCount: number;
  loading: boolean;
  importing: boolean;
  onRefresh: () => void;
}

export function ImportOrgsToolbar({
  search,
  onSearchChange,
  filter,
  onFilterChange,
  totalCount,
  unimportedCount,
  importedCount,
  loading,
  importing,
  onRefresh,
}: ImportOrgsToolbarProps) {
  const tabs = [
    { id: 'all', label: `Tất cả (${totalCount})` },
    { id: 'not_imported', label: `Chưa import (${unimportedCount})` },
    { id: 'imported', label: `Đã import (${importedCount})` },
  ] as const;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-3">
      <div className="relative flex-1 min-w-0">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm theo slug, tên hoặc mô tả org..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5 text-[11px] font-medium">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterChange(tab.id)}
              className={`rounded-md px-2 py-1 transition-colors whitespace-nowrap ${
                filter === tab.id
                  ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading || importing}
          title="Tải lại danh sách organizations từ GitHub"
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
    </div>
  );
}
