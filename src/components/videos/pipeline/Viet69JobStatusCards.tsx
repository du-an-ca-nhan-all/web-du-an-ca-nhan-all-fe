import { Activity, ExternalLink, RefreshCw, Settings2 } from 'lucide-react';
import type { Viet69PageCrawlStatusResponse } from '../../../api/generated/data-contracts';
import { formatDateTime } from '../../../utils/format';
import { formatMsDuration } from '../videoConstants';

interface Viet69JobStatusCardsProps {
  status: Viet69PageCrawlStatusResponse | null;
  loading: boolean;
  autoRefresh: boolean;
  onToggleAutoRefresh: () => void;
  onRefresh: () => void;
}

export function Viet69JobStatusCards({
  status,
  loading,
  autoRefresh,
  onToggleAutoRefresh,
  onRefresh,
}: Viet69JobStatusCardsProps) {
  const crawl = status?.crawlState;
  const imp = status?.importState;
  const cfg = status?.config;

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Activity className="h-4 w-4 text-blue-600 dark:text-blue-400" />
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            Trạng thái Page-Crawl & Import Job
          </span>
          {status && (
            <>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                  status.enabled
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                }`}
              >
                {status.enabled ? 'Job Đang Bật' : 'Job Đang Tắt'}
              </span>
              {status.storageMode && (
                <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:text-slate-300">
                  {status.storageMode}
                </span>
              )}
              {status.nextPage !== undefined && (
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Trang kế tiếp:{' '}
                  <strong className="font-mono text-slate-900 dark:text-slate-100">
                    #{status.nextPage}
                  </strong>
                  {status.nextPageUrl && (
                    <a
                      href={status.nextPageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-1 inline-flex items-center text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </span>
              )}
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={onToggleAutoRefresh}
              className="rounded border-slate-300 text-blue-600"
            />
            <span>Tự động làm mới (10s)</span>
          </label>
          <button
            type="button"
            disabled={loading}
            onClick={onRefresh}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
        </div>
      </div>

      {/* Crawl vs Import Snapshots */}
      {status && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Crawl State */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                1. Page Crawl Job
              </h4>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  crawl?.running
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 animate-pulse'
                    : status.restingBetweenCycles
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {crawl?.running ? 'RUNNING' : status.restingBetweenCycles ? 'RESTING' : 'IDLE'}
              </span>
            </div>

            {status.restingBetweenCycles && status.nextCycleAt && (
              <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-300">
                Đang nghỉ giữa chu kỳ — chạy lại lúc{' '}
                <strong className="font-mono">{formatDateTime(status.nextCycleAt)}</strong> (còn{' '}
                {formatMsDuration((status.restRemainingSeconds ?? 0) * 1000)})
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-500">Tổng trang đã crawl</p>
                <p className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                  {crawl?.totalPagesCrawled ?? 0}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-500">Tổng slug đã đẩy queue</p>
                <p className="mt-0.5 font-mono text-base font-bold text-blue-600 dark:text-blue-400">
                  {crawl?.totalEnqueued ?? 0}
                </p>
              </div>
            </div>

            <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
              <p>
                Lần chạy gần nhất:{' '}
                <strong className="text-slate-900 dark:text-slate-200">
                  {formatDateTime(crawl?.lastRunAt)}
                </strong>{' '}
                ({formatMsDuration(crawl?.lastDurationMs)})
              </p>
              {crawl?.lastSummary && (
                <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  Lần cuối: pages={crawl.lastSummary.pagesCrawled ?? 0} · enqueued=
                  {crawl.lastSummary.enqueued ?? 0} · skipExist=
                  {crawl.lastSummary.skippedExisting ?? 0} · skipDup=
                  {crawl.lastSummary.skippedDuplicate ?? 0} · skipCooldown=
                  {crawl.lastSummary.skippedCooldown ?? 0}
                </p>
              )}
              {crawl?.lastError && (
                <p className="rounded bg-red-50 dark:bg-red-950/30 p-2 font-mono text-[10px] text-red-700 dark:text-red-300 break-all">
                  Lỗi gần nhất: {crawl.lastError}
                </p>
              )}
            </div>
          </div>

          {/* Import State */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                2. Import Worker Job
              </h4>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  imp?.running
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 animate-pulse'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {imp?.running ? 'IMPORTING' : 'IDLE'}
              </span>
            </div>

            {imp?.currentImportingSlug && (
              <div className="rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/30 px-3 py-2 font-mono text-[11px] text-blue-800 dark:text-blue-300 truncate">
                Đang xử lý: {imp.currentImportingSlug}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-500">Imported</p>
                <p className="mt-0.5 font-mono text-base font-bold text-emerald-600 dark:text-emerald-400">
                  {imp?.totalImported ?? 0}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-500">Skipped</p>
                <p className="mt-0.5 font-mono text-base font-bold text-slate-700 dark:text-slate-200">
                  {imp?.totalSkipped ?? 0}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-2.5">
                <p className="text-[10px] text-slate-500">Failed</p>
                <p className="mt-0.5 font-mono text-base font-bold text-red-600 dark:text-red-400">
                  {imp?.totalFailed ?? 0}
                </p>
              </div>
            </div>

            <div className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
              <p>
                Lần chạy gần nhất:{' '}
                <strong className="text-slate-900 dark:text-slate-200">
                  {formatDateTime(imp?.lastRunAt)}
                </strong>{' '}
                ({formatMsDuration(imp?.lastDurationMs)})
              </p>
              {imp?.lastSummary && (
                <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  Batch cuối: dequeued={imp.lastSummary.dequeued ?? 0} · imported=
                  {imp.lastSummary.imported ?? 0} · skipped={imp.lastSummary.skipped ?? 0} · failed=
                  {imp.lastSummary.failed ?? 0} · remain={imp.lastSummary.remainingQueueSize ?? 0}
                </p>
              )}
              {imp?.lastError && (
                <p className="rounded bg-red-50 dark:bg-red-950/30 p-2 font-mono text-[10px] text-red-700 dark:text-red-300 break-all">
                  Lỗi gần nhất: {imp.lastError}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Config Snapshot */}
      {cfg && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
            <Settings2 className="h-3.5 w-3.5 text-slate-400" />
            Cấu hình Page-Crawl Job hiện tại
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
            {[
              ['startPage → endPage', `${cfg.startPage ?? '—'} → ${cfg.endPage ?? '—'}`],
              ['cycleRest (m)', cfg.cycleRestMinutes ?? '—'],
              ['maxPagesPerCrawl', cfg.maxPagesPerCrawl ?? '—'],
              ['Queue (min / max)', `${cfg.minQueueSize ?? '—'} / ${cfg.maxQueueSize ?? '—'}`],
              ['crawlFixedDelay', cfg.crawlFixedDelay ?? '—'],
              ['importFixedRate', cfg.importFixedRate ?? '—'],
              ['importBatchSize', cfg.importBatchSize ?? '—'],
              ['importThreads', cfg.importThreads ?? '—'],
              ['failureCooldown (m)', cfg.failureCooldownMinutes ?? '—'],
            ].map(([label, val]) => (
              <div
                key={String(label)}
                className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-2.5 py-1.5"
              >
                <p className="text-[10px] text-slate-500">{label}</p>
                <p className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {String(val)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
