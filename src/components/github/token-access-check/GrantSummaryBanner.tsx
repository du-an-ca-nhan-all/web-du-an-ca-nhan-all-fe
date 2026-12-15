import { AlertCircle, Loader2 } from 'lucide-react';
import type { GitHubTokenResponse } from '../../../api';
import type { AccessSummaryMetrics, BatchProgress } from './types';

interface GrantSummaryBannerProps {
  token: GitHubTokenResponse;
  error: string | null;
  batchProgress: BatchProgress | null;
  stopping: boolean;
  summary: AccessSummaryMetrics;
}

export function GrantSummaryBanner({
  token,
  error,
  batchProgress,
  stopping,
  summary,
}: GrantSummaryBannerProps) {
  const isGrantMode = batchProgress?.mode === 'grant-orgs';
  const isLeaveMode = batchProgress?.mode === 'leave-orgs';
  const isMutationMode = isGrantMode || isLeaveMode;
  const progressPercent = batchProgress
    ? Math.min(
        100,
        Math.round((batchProgress.completed / Math.max(1, batchProgress.total)) * 100)
      )
    : 0;

  return (
    <>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-900 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {batchProgress && (
        <div
          className={`rounded-xl border p-3.5 space-y-2 ${
            isGrantMode
              ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/25'
              : isLeaveMode
                ? 'border-rose-200 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/25'
                : 'border-blue-200 dark:border-blue-900/60 bg-blue-50/60 dark:bg-blue-950/25'
          }`}
        >
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100">
              <Loader2
                className={`h-3.5 w-3.5 animate-spin ${
                  isGrantMode
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : isLeaveMode
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-blue-600 dark:text-blue-400'
                }`}
              />
              {stopping
                ? 'Đang dừng sau mục hiện tại...'
                : isGrantMode
                  ? `Đang cấp quyền Organization (${batchProgress.completed}/${batchProgress.total})...`
                  : isLeaveMode
                    ? `Đang rời Organization (${batchProgress.completed}/${batchProgress.total})...`
                    : `Đang kiểm tra ${
                        batchProgress.mode === 'organizations' ? 'Organization' : 'Repository'
                      } (${batchProgress.completed}/${batchProgress.total})...`}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
              {isMutationMode ? 'Thành công: ' : 'Đạt: '}
              <strong className="text-emerald-700 dark:text-emerald-400">
                {batchProgress.ok}
              </strong>{' '}
              · {isMutationMode ? 'Thất bại: ' : 'Thiếu quyền: '}
              <strong className="text-red-700 dark:text-red-400">
                {batchProgress.issues}
              </strong>
            </span>
          </div>
          <div
            className={`h-1.5 w-full overflow-hidden rounded-full ${
              isGrantMode
                ? 'bg-emerald-200/70 dark:bg-slate-800'
                : isLeaveMode
                  ? 'bg-rose-200/70 dark:bg-slate-800'
                  : 'bg-blue-200/70 dark:bg-slate-800'
            }`}
          >
            <div
              className={`h-full transition-all duration-150 ${
                isGrantMode
                  ? 'bg-emerald-600 dark:bg-emerald-500'
                  : isLeaveMode
                    ? 'bg-rose-600 dark:bg-rose-500'
                    : 'bg-blue-600 dark:bg-blue-500'
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-3">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Organizations đủ quyền Admin
          </p>
          <p className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            <span className="text-emerald-600 dark:text-emerald-400">{summary.okOrgCount}</span>
            <span className="text-xs font-normal text-slate-400">
              {' '}
              / {summary.checkedOrgCount} đã check
            </span>
          </p>
          {summary.issueOrgCount > 0 && (
            <p className="mt-0.5 text-[11px] text-red-600 dark:text-red-400">
              {summary.issueOrgCount} thiếu quyền Admin
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-3">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Repositories đủ Đọc &amp; Ghi
          </p>
          <p className="mt-1 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            <span className="text-emerald-600 dark:text-emerald-400">{summary.okRepoCount}</span>
            <span className="text-xs font-normal text-slate-400">
              {' '}
              / {summary.checkedRepoCount} đã check
            </span>
          </p>
          {summary.issueRepoCount > 0 && (
            <p className="mt-0.5 text-[11px] text-red-600 dark:text-red-400">
              {summary.issueRepoCount} thiếu quyền
            </p>
          )}
        </div>

        <div className="col-span-2 sm:col-span-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-3">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Trạng thái Token
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                token.isActive
                  ? 'bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {token.isActive ? 'Đang bật' : 'Đã tắt'}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                token.isSuperToken
                  ? 'bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {token.isSuperToken ? 'Super Token' : 'Thường'}
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
