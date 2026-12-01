import { RefreshCw, Search } from 'lucide-react';
import type { InvitationStateFilter } from './useOrgInvitations';

interface InvitationsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  stateFilter: InvitationStateFilter;
  onStateFilterChange: (nextState: InvitationStateFilter) => void;
  loading: boolean;
  isBusy: boolean;
  onRefresh: () => void;
}

const FILTER_TABS: ReadonlyArray<{ id: InvitationStateFilter; label: string }> = [
  { id: 'pending', label: 'Đang chờ' },
  { id: 'active', label: 'Đã tham gia' },
  { id: 'all', label: 'Tất cả' },
];

export function InvitationsToolbar({
  search,
  onSearchChange,
  stateFilter,
  onStateFilterChange,
  loading,
  isBusy,
  onRefresh,
}: InvitationsToolbarProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-3">
      <div className="relative flex-1 min-w-0">
        <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Tìm tên organization, vai trò..."
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5 text-[11px] font-medium">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              disabled={isBusy}
              onClick={() => onStateFilterChange(tab.id)}
              className={`cursor-pointer rounded-md px-2.5 py-1 transition-colors whitespace-nowrap disabled:opacity-50 ${
                stateFilter === tab.id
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
          disabled={loading || isBusy}
          title="Tải lại danh sách lời mời"
          aria-label="Tải lại danh sách lời mời"
          className="cursor-pointer inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] p-1.5 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
    </div>
  );
}
