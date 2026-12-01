import { Search } from 'lucide-react';
import type { NormalizedOrgTarget, ResultTab, StatusFilter } from './types';
import { STATUS_FILTER_OPTIONS } from './utils';

interface TokenAccessToolbarProps {
  activeTab: ResultTab;
  search: string;
  selectedRepoOrg: string;
  statusFilter: StatusFilter;
  totalRepoCount: number;
  normalizedOrgs: NormalizedOrgTarget[];
  isRunning: boolean;
  onSearchChange: (value: string) => void;
  onSelectedRepoOrgChange: (org: string) => void;
  onStatusFilterChange: (filter: StatusFilter) => void;
}

export function TokenAccessToolbar({
  activeTab,
  search,
  selectedRepoOrg,
  statusFilter,
  totalRepoCount,
  normalizedOrgs,
  isRunning,
  onSearchChange,
  onSelectedRepoOrgChange,
  onStatusFilterChange,
}: TokenAccessToolbarProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1 min-w-0">
        <div className="relative flex-1 max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              activeTab === 'organizations' ? 'Tìm organization...' : 'Tìm repository...'
            }
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] pl-8 pr-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>

        {activeTab === 'repositories' && (
          <select
            value={selectedRepoOrg}
            disabled={isRunning}
            onChange={(e) => onSelectedRepoOrgChange(e.target.value)}
            aria-label="Lọc repository theo Organization"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-2.5 py-1.5 font-mono text-xs text-slate-800 dark:text-slate-200 focus:border-blue-600 focus:outline-none disabled:opacity-60 sm:max-w-[200px]"
          >
            <option value="">Tất cả Org ({totalRepoCount})</option>
            {normalizedOrgs.map((o) => (
              <option key={o.org} value={o.org}>
                {o.org}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5 text-[11px] font-medium shrink-0 self-start sm:self-auto">
        {STATUS_FILTER_OPTIONS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onStatusFilterChange(f.id)}
            className={`cursor-pointer rounded-md px-2 py-1 transition-colors whitespace-nowrap ${
              statusFilter === f.id
                ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}
