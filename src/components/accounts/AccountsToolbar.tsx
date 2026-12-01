import { Search, X } from 'lucide-react';
import type { StatusFilter } from './accountViewUtils';

interface AccountsToolbarProps {
  searchQuery: string;
  statusFilter: StatusFilter;
  serviceFilter: string;
  knownServices: string[];
  hasActiveFilters: boolean;
  onSearchQueryChange: (value: string) => void;
  onStatusFilterChange: (value: StatusFilter) => void;
  onServiceFilterChange: (value: string) => void;
  onClearFilters: () => void;
}

const STATUS_TABS: readonly { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'active', label: 'Hoạt động' },
  { id: 'other', label: 'Khác' },
];

export function AccountsToolbar({
  searchQuery,
  statusFilter,
  serviceFilter,
  knownServices,
  hasActiveFilters,
  onSearchQueryChange,
  onStatusFilterChange,
  onServiceFilterChange,
  onClearFilters,
}: AccountsToolbarProps) {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div className="flex flex-1 flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="Tìm theo username, họ tên, email, ID hoặc role..."
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-colors"
          />
        </div>

        {/* Interactive segmented filter control */}
        <div className="inline-flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 p-1 self-start sm:self-auto">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onStatusFilterChange(tab.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
      </div>

      <div className="flex items-center gap-2.5 flex-wrap">
        <select
          value={serviceFilter}
          onChange={(e) => onServiceFilterChange(e.target.value)}
          aria-label="Lọc theo dịch vụ"
          className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
        >
          <option value="all">Tất cả dịch vụ</option>
          {knownServices.map((svc) => (
            <option key={svc} value={svc}>
              Dịch vụ: {svc}
            </option>
          ))}
          <option value="__unassigned__">Chưa gán dịch vụ nào</option>
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <X className="h-3.5 w-3.5" />
            Xóa bộ lọc
          </button>
        )}
      </div>
    </div>
  );
}
