import { useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, ShieldCheck, Square, X } from 'lucide-react';
import { ExistenceStatusBadge, type ExistenceStatusValue } from './existenceStatus';

export interface ExistenceCheckBannerItem {
  target: string;
  status: ExistenceStatusValue;
  message?: string;
  cascadedReposCount?: number;
}

export interface ExistenceCheckBannerState {
  scopeLabel: string;
  total: number;
  completed: number;
  existsCount: number;
  flaggedCount: number;
  deletedCount: number;
  unverifiedCount: number;
  cascadedReposTotal: number;
  stopped: boolean;
  currentTarget?: string;
  items: ExistenceCheckBannerItem[];
}

interface ExistenceCheckBannerProps {
  summary: ExistenceCheckBannerState;
  checking: boolean;
  stopping: boolean;
  onStop: () => void;
  onDismiss: () => void;
}

export function ExistenceCheckBanner({
  summary,
  checking,
  stopping,
  onStop,
  onDismiss,
}: ExistenceCheckBannerProps) {
  const [expanded, setExpanded] = useState(false);
  const progressPct =
    summary.total > 0 ? Math.min(100, Math.round((summary.completed / summary.total) * 100)) : 0;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 py-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          {checking ? (
            <Loader2 className="h-4 w-4 animate-spin text-blue-600 shrink-0" />
          ) : (
            <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          )}
          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
            {checking
              ? `Đang kiểm tra tồn tại: ${summary.scopeLabel}`
              : summary.stopped
                ? `Đã dừng kiểm tra: ${summary.scopeLabel}`
                : `Hoàn tất kiểm tra: ${summary.scopeLabel}`}
          </span>
          <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
            ({summary.completed}/{summary.total})
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {checking ? (
            <button
              type="button"
              disabled={stopping}
              onClick={onStop}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-2.5 py-1 text-[11px] font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 disabled:opacity-50 transition-colors"
            >
              <Square className="h-3 w-3 fill-current" />
              {stopping ? 'Đang dừng...' : 'Dừng'}
            </button>
          ) : (
            <>
              {summary.items.length > 0 && (
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  {expanded ? (
                    <>
                      <ChevronUp className="h-3.5 w-3.5" /> Ẩn chi tiết
                    </>
                  ) : (
                    <>
                      <ChevronDown className="h-3.5 w-3.5" /> Chi tiết ({summary.items.length})
                    </>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Đóng tóm tắt kiểm tra"
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {checking && (
        <div className="space-y-1">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-blue-600 transition-all duration-200"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          {summary.currentTarget && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Đang kiểm tra: <span className="font-mono">{summary.currentTarget}</span>
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className="rounded-md bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 font-mono text-emerald-700 dark:text-emerald-300">
          Còn tồn tại: {summary.existsCount}
        </span>
        <span className="rounded-md bg-orange-50 dark:bg-orange-950/40 px-2 py-0.5 font-mono text-orange-700 dark:text-orange-300">
          Bị gắn cờ: {summary.flaggedCount}
        </span>
        <span className="rounded-md bg-red-50 dark:bg-red-950/40 px-2 py-0.5 font-mono text-red-700 dark:text-red-300">
          Đã bị xoá: {summary.deletedCount}
        </span>
        <span className="rounded-md bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 font-mono text-amber-800 dark:text-amber-300">
          Không thể xác minh: {summary.unverifiedCount}
        </span>
        {summary.cascadedReposTotal > 0 && (
          <span className="rounded-md bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 font-mono text-rose-700 dark:text-rose-300">
            Repo con đánh dấu theo: {summary.cascadedReposTotal}
          </span>
        )}
      </div>

      {expanded && summary.items.length > 0 && (
        <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#090D16] text-[11px]">
          {summary.items.map((item, idx) => (
            <div
              key={`${item.target}-${idx}`}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono font-medium text-slate-800 dark:text-slate-200 truncate">
                  {item.target}
                </span>
                <ExistenceStatusBadge status={item.status} compact />
                {typeof item.cascadedReposCount === 'number' && item.cascadedReposCount > 0 && (
                  <span className="font-mono text-[10px] text-red-600 dark:text-red-400">
                    +{item.cascadedReposCount} repo con
                  </span>
                )}
              </div>
              {item.message && (
                <span className="text-slate-500 dark:text-slate-400 truncate max-w-md">
                  {item.message}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
