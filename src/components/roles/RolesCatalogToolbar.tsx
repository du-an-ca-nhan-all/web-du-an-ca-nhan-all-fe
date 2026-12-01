import type { FormEvent } from 'react';
import { AlertCircle, Loader2, RefreshCw, Search, ShieldCheck, X } from 'lucide-react';

interface RolesCatalogToolbarProps {
  globalRole: string;
  serviceCount: number;
  queryInput: string;
  onQueryInputChange: (value: string) => void;
  activeServerQuery: string;
  queryLoading: boolean;
  onSubmit: (event: FormEvent) => void;
  onResetQuery: () => void;
  activeError: string | null;
  onRefresh: () => void;
}

export function RolesCatalogToolbar({
  globalRole,
  serviceCount,
  queryInput,
  onQueryInputChange,
  activeServerQuery,
  queryLoading,
  onSubmit,
  onResetQuery,
  activeError,
  onRefresh,
}: RolesCatalogToolbarProps) {
  return (
    <>
      {/* Global role structural strip */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0" />
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Vai trò toàn cục áp dụng cho mọi dịch vụ (globalRole)
            </p>
            <p className="mt-1 font-mono text-lg font-semibold text-slate-900 dark:text-slate-50">
              {globalRole}
            </p>
          </div>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          {serviceCount} dịch vụ trong danh mục · GET /v1/account/roles
        </div>
      </div>

      {/* Live query form for GET /v1/account/roles?serviceCode=... */}
      <form
        onSubmit={onSubmit}
        className="flex flex-col sm:flex-row sm:items-center gap-2.5"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={queryInput}
            onChange={(e) => onQueryInputChange(e.target.value)}
            placeholder="Truy vấn theo mã serviceCode (ví dụ: VIDEOS_MANAGE)..."
            className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] pl-9 pr-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
          />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="submit"
            disabled={queryLoading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-medium text-white disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
          >
            {queryLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Tra cứu API
          </button>
          {activeServerQuery && (
            <button
              type="button"
              onClick={onResetQuery}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <X className="h-3.5 w-3.5" />
              Xem tất cả
            </button>
          )}
        </div>
      </form>

      {activeError && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-4 py-3 text-xs text-red-900 dark:text-red-300"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{activeError}</span>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 dark:border-red-800 px-3 py-1.5 text-xs font-medium hover:bg-red-100/70 dark:hover:bg-red-900/40 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Tải lại
          </button>
        </div>
      )}
    </>
  );
}
