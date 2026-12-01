import { useMemo, useState } from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';
import type { AccountResponse } from '../types/api';
import { AccountsTable } from './accounts/AccountsTable';
import { AccountsToolbar } from './accounts/AccountsToolbar';
import {
  computeAccountStats,
  filterAndSortAccounts,
  type SortDirection,
  type SortField,
  type StatusFilter,
} from './accounts/accountViewUtils';

interface AccountsViewProps {
  accounts: AccountResponse[];
  loading: boolean;
  error: string | null;
  knownServices: string[];
  serviceFilter: string;
  onServiceFilterChange: (service: string) => void;
  onSelectAccount: (account: AccountResponse) => void;
  onOpenCreate: () => void;
  onRefresh: () => void;
}

export function AccountsView({
  accounts,
  loading,
  error,
  knownServices,
  serviceFilter,
  onServiceFilterChange,
  onSelectAccount,
  onOpenCreate,
  onRefresh,
}: AccountsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortField, setSortField] = useState<SortField>('id');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  const stats = useMemo(() => computeAccountStats(accounts), [accounts]);

  const filteredAccounts = useMemo(
    () =>
      filterAndSortAccounts(accounts, {
        searchQuery,
        statusFilter,
        serviceFilter,
        sortField,
        sortDir,
      }),
    [accounts, searchQuery, statusFilter, serviceFilter, sortField, sortDir]
  );

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const hasActiveFilters =
    searchQuery.trim().length > 0 || statusFilter !== 'all' || serviceFilter !== 'all';

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    onServiceFilterChange('all');
  };

  const showPlaceholderMetric = loading && accounts.length === 0;

  return (
    <div className="space-y-6">
      {/* Flat KPI strip with 1px hairline dividers (single elevation) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] divide-y lg:divide-y-0 divide-x divide-slate-200 dark:divide-slate-800">
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Tổng tài khoản</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {showPlaceholderMetric ? '—' : stats.total}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Super Admin</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-blue-600 dark:text-blue-400">
            {showPlaceholderMetric ? '—' : stats.superAdmins}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Đang hoạt động</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
            {showPlaceholderMetric ? '—' : stats.active}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Dịch vụ đã gán quyền</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-50">
            {showPlaceholderMetric ? '—' : stats.servicesCount}
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <AccountsToolbar
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        serviceFilter={serviceFilter}
        knownServices={knownServices}
        hasActiveFilters={hasActiveFilters}
        onSearchQueryChange={setSearchQuery}
        onStatusFilterChange={setStatusFilter}
        onServiceFilterChange={onServiceFilterChange}
        onClearFilters={clearFilters}
      />

      {/* Error Banner */}
      {error && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-4 py-3 text-xs text-red-900 dark:text-red-300"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-semibold">Không thể tải danh sách tài khoản</p>
              <p className="mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-lg border border-red-300 dark:border-red-800 px-3 py-1.5 text-xs font-medium hover:bg-red-100/70 dark:hover:bg-red-900/40 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Thử lại
          </button>
        </div>
      )}

      {/* High-Density Data Table */}
      <AccountsTable
        accounts={accounts}
        filteredAccounts={filteredAccounts}
        loading={loading}
        sortField={sortField}
        sortDir={sortDir}
        hasActiveFilters={hasActiveFilters}
        onToggleSort={toggleSort}
        onSelectAccount={onSelectAccount}
        onClearFilters={clearFilters}
        onOpenCreate={onOpenCreate}
      />
    </div>
  );
}
