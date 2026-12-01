import { Square, X, XCircle } from 'lucide-react';
import type { SyncSummaryState } from './types';
import { isAdminMember, sortOrgMembers } from './utils';

interface BatchPullProgressBannerProps {
  syncSummary: SyncSummaryState;
  pullingAll: boolean;
  stoppingPull: boolean;
  onStopPull: () => void;
  onDismiss: () => void;
}

export function BatchPullProgressBanner({
  syncSummary,
  pullingAll,
  stoppingPull,
  onStopPull,
  onDismiss,
}: BatchPullProgressBannerProps) {
  const progressPercent =
    syncSummary.total > 0
      ? Math.min(100, Math.round((syncSummary.completed / syncSummary.total) * 100))
      : 0;

  return (
    <section className="overflow-hidden rounded-xl border border-blue-200 dark:border-blue-900/60 bg-white dark:bg-[#0F172A]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-blue-50/50 dark:bg-blue-950/25 px-5 py-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
              Kết quả pull thành viên GitHub · {syncSummary.scopeLabel}
            </h3>
            {syncSummary.stopped && !pullingAll && (
              <span className="rounded bg-amber-100 dark:bg-amber-900/50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:text-amber-300">
                Đã dừng sớm
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
            {pullingAll && syncSummary.currentOrg ? (
              <>
                Đang pull{' '}
                <span className="font-mono font-medium text-slate-700 dark:text-slate-200">
                  {syncSummary.currentOrg}
                </span>{' '}
                · {syncSummary.completed}/{syncSummary.total}
              </>
            ) : (
              <>
                Hoàn tất {syncSummary.completed}/{syncSummary.total} organization ·{' '}
                <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                  {syncSummary.success} thành công
                </span>
                {syncSummary.failed > 0 && (
                  <>
                    {' · '}
                    <span className="text-red-600 dark:text-red-400 font-medium">
                      {syncSummary.failed} lỗi
                    </span>
                  </>
                )}
              </>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {pullingAll ? (
            <button
              type="button"
              disabled={stoppingPull}
              onClick={onStopPull}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-2.5 py-1 text-[11px] font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 disabled:opacity-50 transition-colors"
            >
              <Square className="h-3 w-3 fill-current" />
              {stoppingPull ? 'Đang dừng...' : 'Dừng'}
            </button>
          ) : (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Đóng kết quả pull"
              className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {pullingAll && syncSummary.total > 0 && (
        <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      )}

      {syncSummary.items.length > 0 && (
        <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
          {syncSummary.items.map((item, idx) => {
            if (item.status === 'error') {
              return (
                <div
                  key={`${item.org}-${idx}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-2.5 bg-red-50/35 dark:bg-red-950/15"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <XCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                        {item.org || '—'}
                      </span>
                      <span className="rounded bg-red-100 dark:bg-red-950/60 px-1.5 py-0.5 font-mono text-[10px] font-medium text-red-700 dark:text-red-300">
                        Lỗi
                      </span>
                    </div>
                    {item.message && (
                      <p className="mt-0.5 text-[11px] text-red-700 dark:text-red-300">
                        {item.message}
                      </p>
                    )}
                  </div>
                </div>
              );
            }

            const members = sortOrgMembers(item.ownerAccountUsernames);
            const admins = members.filter(isAdminMember);
            return (
              <div
                key={`${item.org}-${idx}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {item.org || '—'}
                    </span>
                    <span className="rounded bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 font-mono text-[10px] font-medium text-indigo-700 dark:text-indigo-300">
                      {admins.length} admin / {members.length} thành viên
                    </span>
                    {item.source && (
                      <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                        {item.source}
                      </span>
                    )}
                  </div>
                  {item.message && (
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {item.message}
                    </p>
                  )}
                </div>
                {item.checkedTokensCount !== undefined && (
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                    {item.checkedTokensCount} token kiểm tra
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
