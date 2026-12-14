import { AlertTriangle, Clock, Gauge, Loader2, RefreshCw, X } from 'lucide-react';
import type {
  GitHubRateLimitBucket,
  GitHubTokenRateLimitResponse,
} from '../../../api';
import { formatDateTime, formatDurationSeconds } from '../../../utils/format';
import { getRemainingSeconds } from './useTokenRateLimit';

interface TokenRateLimitCardProps {
  result: GitHubTokenRateLimitResponse;
  isRefreshing: boolean;
  onRefresh: () => void;
  onDismiss: () => void;
}

function getQuotaTone(remaining: number, limit: number) {
  const ratio = limit > 0 ? remaining / limit : 0;
  if (remaining <= 0 || ratio < 0.15) {
    return {
      boxClass:
        'border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/30 text-red-900 dark:text-red-200',
      barClass: 'bg-red-500 dark:bg-red-400',
      textClass: 'text-red-700 dark:text-red-300',
    };
  }
  if (ratio < 0.4) {
    return {
      boxClass:
        'border-amber-200 dark:border-amber-900/60 bg-amber-50/75 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200',
      barClass: 'bg-amber-500 dark:bg-amber-400',
      textClass: 'text-amber-700 dark:text-amber-300',
    };
  }
  return {
    boxClass:
      'border-sky-200 dark:border-sky-900/60 bg-sky-50/75 dark:bg-sky-950/30 text-sky-900 dark:text-sky-200',
    barClass: 'bg-emerald-500 dark:bg-emerald-400',
    textClass: 'text-emerald-700 dark:text-emerald-300',
  };
}

function formatWindowUnit(window?: string): string {
  return window === 'minute' ? '/phút' : '/giờ';
}

function SecondaryBucketChip({
  label,
  bucket,
}: {
  label: string;
  bucket: GitHubRateLimitBucket;
}) {
  const low = bucket.limit > 0 && bucket.remaining / bucket.limit < 0.2;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
        low
          ? 'border-amber-300/80 dark:border-amber-800/70 bg-amber-100/70 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
          : 'border-black/10 dark:border-white/10 bg-white/70 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300'
      }`}
    >
      <span className="font-sans font-medium opacity-75">{label}:</span>
      <span>
        {bucket.remaining.toLocaleString('vi-VN')}/{bucket.limit.toLocaleString('vi-VN')}
      </span>
      <span className="opacity-65">{formatWindowUnit(bucket.window)}</span>
    </span>
  );
}

export function TokenRateLimitCard({
  result,
  isRefreshing,
  onRefresh,
  onDismiss,
}: TokenRateLimitCardProps) {
  if (!result.ok || !result.core) {
    return (
      <div className="mt-1.5 flex items-start justify-between gap-2.5 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50/75 dark:bg-rose-950/30 px-3 py-2 text-[11px] text-rose-800 dark:text-rose-200">
        <div className="flex items-start gap-2 min-w-0">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-medium">
              <span>Không thể kiểm tra lượt gọi API</span>
              {result.httpStatus !== undefined && (
                <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.25 font-mono text-[10px]">
                  HTTP {result.httpStatus}
                </span>
              )}
            </div>
            {result.message && <p className="opacity-90 break-words">{result.message}</p>}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={isRefreshing}
            onClick={onRefresh}
            aria-label="Kiểm tra lại lượt gọi"
            className="cursor-pointer rounded p-0.5 opacity-70 hover:opacity-100 disabled:opacity-40"
          >
            {isRefreshing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Ẩn thông tin lượt gọi"
            className="cursor-pointer rounded p-0.5 opacity-70 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  const core = result.core;
  const percent =
    core.limit > 0 ? Math.min(100, Math.max(0, Math.round((core.remaining / core.limit) * 100))) : 0;
  const resetSec = getRemainingSeconds(core.resetEpochSeconds, core.secondsUntilReset);
  const tone = getQuotaTone(core.remaining, core.limit);

  const secondaryBuckets: Array<{ label: string; bucket: GitHubRateLimitBucket }> = [
    ...(result.graphql ? [{ label: 'GraphQL', bucket: result.graphql }] : []),
    ...(result.search ? [{ label: 'Search', bucket: result.search }] : []),
    ...(result.codeSearch ? [{ label: 'Code Search', bucket: result.codeSearch }] : []),
  ];

  return (
    <div className={`mt-1.5 rounded-lg border px-3 py-2 text-[11px] space-y-1.5 ${tone.boxClass}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Gauge className="h-3.5 w-3.5 shrink-0" />
            <span>REST API (Core · theo giờ):</span>
          </span>
          <span className={`font-mono font-semibold tabular-nums ${tone.textClass}`}>
            còn {core.remaining.toLocaleString('vi-VN')} / {core.limit.toLocaleString('vi-VN')} lượt
          </span>
          <span className="font-mono text-[10px] opacity-80 tabular-nums">
            (đã dùng {core.used.toLocaleString('vi-VN')} · {percent}%)
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            disabled={isRefreshing}
            onClick={onRefresh}
            title="Làm mới lượt gọi còn lại (không trừ quota)"
            aria-label="Làm mới lượt gọi còn lại"
            className="cursor-pointer rounded p-0.5 opacity-70 hover:opacity-100 disabled:opacity-40"
          >
            {isRefreshing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Ẩn thông tin lượt gọi"
            className="cursor-pointer rounded p-0.5 opacity-70 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
        <div
          className={`h-full rounded-full transition-all duration-300 ${tone.barClass}`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[10px] opacity-85">
        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
          <Clock className="h-3 w-3 shrink-0" />
          {resetSec > 0 ? (
            <span>
              Reset sau {formatDurationSeconds(resetSec)}
              {core.resetAt ? ` (${formatDateTime(core.resetAt)})` : ''}
            </span>
          ) : (
            <span>Đã đến mốc reset — nhấn làm mới để xem chu kỳ mới</span>
          )}
        </span>
        <span className="opacity-75">
          Gọi /rate_limit không trừ quota
          {result.checkedAt ? ` · ${formatDateTime(result.checkedAt)}` : ''}
        </span>
      </div>

      {secondaryBuckets.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          {secondaryBuckets.map(({ label, bucket }) => (
            <SecondaryBucketChip key={label} label={label} bucket={bucket} />
          ))}
        </div>
      )}
    </div>
  );
}
