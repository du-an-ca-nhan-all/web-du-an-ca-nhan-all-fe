import {
  Activity,
  ExternalLink,
  Gauge,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  X,
} from 'lucide-react';
import { GITHUB_QUICK_CREATE_TOKEN_URL } from '../AddTokenModal';
import {
  ACCOUNT_STATUS_META,
  ACCOUNT_STATUS_ORDER,
  type AccountStatusFilter,
  type AccountStatusValue,
} from './tokenAccountStatus';
import type { BatchStatusProgress } from './useTokenStatusCheck';

interface TokensToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  superTokenOnly: boolean;
  onSuperTokenOnlyChange: (value: boolean) => void;
  statusFilter: AccountStatusFilter;
  onStatusFilterChange: (value: AccountStatusFilter) => void;
  statusCounts: Record<AccountStatusValue, number>;
  problemCount: number;
  visibleTokenCount: number;
  superTokenCount: number;
  checkingAllSuperTokens: boolean;
  checkingAllStatuses: boolean;
  batchStatusProgress: BatchStatusProgress | null;
  checkingAllRateLimits: boolean;
  batchRateLimitProgress: BatchStatusProgress | null;
  loading: boolean;
  onCheckAllSuperTokens: () => void;
  onCheckAllStatuses: () => void;
  onCheckAllRateLimits: () => void;
  onRefresh: () => void;
  onOpenAddModal: () => void;
}

export function TokensToolbar({
  search,
  onSearchChange,
  superTokenOnly,
  onSuperTokenOnlyChange,
  statusFilter,
  onStatusFilterChange,
  statusCounts,
  problemCount,
  visibleTokenCount,
  superTokenCount,
  checkingAllSuperTokens,
  checkingAllStatuses,
  batchStatusProgress,
  checkingAllRateLimits,
  batchRateLimitProgress,
  loading,
  onCheckAllSuperTokens,
  onCheckAllStatuses,
  onCheckAllRateLimits,
  onRefresh,
  onOpenAddModal,
}: TokensToolbarProps) {
  const isBusyToolbar =
    loading || checkingAllStatuses || checkingAllRateLimits || checkingAllSuperTokens;

  return (
    <div className="flex flex-col gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm theo username, email, status, preview..."
              aria-label="Tìm kiếm token"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#090D16] pl-8.5 pr-7 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-[#090D16] focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Xóa từ khóa"
                className="cursor-pointer absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1 text-[11px] font-medium self-start">
            <button
              type="button"
              onClick={() => onSuperTokenOnlyChange(false)}
              className={`cursor-pointer rounded-md px-2.5 py-1 transition-colors ${
                !superTokenOnly
                  ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Tất cả
            </button>
            <button
              type="button"
              onClick={() => onSuperTokenOnlyChange(true)}
              className={`cursor-pointer inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${
                superTokenOnly
                  ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Shield className="h-3 w-3" />
              Super Token
            </button>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value as AccountStatusFilter)}
            aria-label="Lọc theo trạng thái account GitHub"
            className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#090D16] px-2.5 py-2 text-xs text-slate-700 dark:text-slate-200 focus:bg-white dark:focus:bg-[#090D16] focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-colors"
          >
            <option value="ALL">Tất cả trạng thái</option>
            {problemCount > 0 && (
              <option value="PROBLEMS">Có vấn đề ({problemCount})</option>
            )}
            {ACCOUNT_STATUS_ORDER.map((statusKey) => {
              const count = statusCounts[statusKey] ?? 0;
              return (
                <option key={statusKey} value={statusKey}>
                  {ACCOUNT_STATUS_META[statusKey].label} ({count})
                </option>
              );
            })}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {visibleTokenCount > 0 && (
            <button
              type="button"
              onClick={onCheckAllStatuses}
              disabled={isBusyToolbar}
              title="Gọi API kiểm tra trạng thái GitHub account cho các token đang hiển thị"
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-teal-200 dark:border-teal-900/60 bg-teal-50/75 dark:bg-teal-950/35 px-3 py-2 text-xs font-medium text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-950/60 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {checkingAllStatuses ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Activity className="h-3.5 w-3.5" />
              )}
              {checkingAllStatuses && batchStatusProgress
                ? `Đang kiểm tra (${batchStatusProgress.current}/${batchStatusProgress.total})...`
                : `Kiểm tra status (${visibleTokenCount})`}
            </button>
          )}

          {visibleTokenCount > 0 && (
            <button
              type="button"
              onClick={onCheckAllRateLimits}
              disabled={isBusyToolbar}
              title="Kiểm tra số lượt gọi GitHub API còn lại (theo giờ/phút, không trừ quota) cho các token đang hiển thị"
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-sky-200 dark:border-sky-900/60 bg-sky-50/75 dark:bg-sky-950/35 px-3 py-2 text-xs font-medium text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-950/60 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {checkingAllRateLimits ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Gauge className="h-3.5 w-3.5" />
              )}
              {checkingAllRateLimits && batchRateLimitProgress
                ? `Đang đo lượt (${batchRateLimitProgress.current}/${batchRateLimitProgress.total})...`
                : `Kiểm tra lượt gọi (${visibleTokenCount})`}
            </button>
          )}

          {superTokenCount > 0 && (
            <button
              type="button"
              onClick={onCheckAllSuperTokens}
              disabled={isBusyToolbar}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/75 dark:bg-indigo-950/35 px-3 py-2 text-xs font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {checkingAllSuperTokens ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ShieldCheck className="h-3.5 w-3.5" />
              )}
              {checkingAllSuperTokens
                ? 'Đang kiểm tra...'
                : `Kiểm tra ${superTokenCount} Super Token`}
            </button>
          )}

          <button
            type="button"
            onClick={onRefresh}
            disabled={isBusyToolbar}
            title="Tải lại danh sách token"
            aria-label="Tải lại danh sách token"
            className="cursor-pointer inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <a
            href={GITHUB_QUICK_CREATE_TOKEN_URL}
            target="_blank"
            rel="noopener noreferrer"
            title="Mở trang tạo nhanh Personal Access Token trên GitHub với đầy đủ scopes"
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <ExternalLink className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            Tạo nhanh Token
          </a>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm Token
          </button>
        </div>
      </div>
    </div>
  );
}
