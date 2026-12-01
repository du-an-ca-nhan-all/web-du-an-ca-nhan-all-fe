import { CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import type { GitHubOrgInviteMemberResponse } from '../../../api';
import type { AutoInviteBatchState } from './types';

interface AutoInviteResultPanelsProps {
  singleResult: GitHubOrgInviteMemberResponse | null;
  batchState: AutoInviteBatchState | null;
  submitting: boolean;
  stopping: boolean;
}

export function AutoInviteResultPanels({
  singleResult,
  batchState,
  submitting,
  stopping,
}: AutoInviteResultPanelsProps) {
  return (
    <>
      {/* Single Invite Result */}
      {singleResult && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/25 p-4 space-y-1.5 text-xs">
          <div className="flex items-start gap-2 text-emerald-900 dark:text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <div className="min-w-0 flex-1 space-y-1">
              <p className="font-semibold">
                {singleResult.message || 'Đã gửi lời mời thành công'}
              </p>
              <p className="text-emerald-800/90 dark:text-emerald-300/90">
                User:{' '}
                <span className="font-mono font-semibold">
                  @{singleResult.username || '—'}
                </span>{' '}
                · Org: <span className="font-mono font-semibold">{singleResult.org}</span> · Role:{' '}
                <span className="font-mono">{singleResult.role || 'member'}</span> · Trạng thái:{' '}
                <span className="font-mono font-semibold">{singleResult.state || 'pending'}</span>
              </p>
              {singleResult.invitationUrl && (
                <a
                  href={singleResult.invitationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-blue-600 dark:text-blue-400 hover:underline break-all"
                >
                  <span>{singleResult.invitationUrl}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Batch Progress */}
      {batchState && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#090D16] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {submitting
                ? stopping
                  ? 'Đang dừng sau org hiện tại...'
                  : `Đang gửi lời mời (${batchState.completed}/${batchState.total})...`
                : batchState.stopped
                  ? `Đã dừng (${batchState.completed}/${batchState.total})`
                  : `Hoàn tất (${batchState.completed}/${batchState.total})`}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
              OK:{' '}
              <strong className="text-emerald-700 dark:text-emerald-400">
                {batchState.success}
              </strong>{' '}
              · Lỗi:{' '}
              <strong className="text-red-700 dark:text-red-400">{batchState.failed}</strong>
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-150"
              style={{
                width: `${Math.min(
                  100,
                  Math.round((batchState.completed / Math.max(1, batchState.total)) * 100)
                )}%`,
              }}
            />
          </div>

          {batchState.items.length > 0 && (
            <div className="max-h-36 overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800 text-[11px]">
              {batchState.items.map((item) => (
                <div key={item.org} className="flex items-center justify-between gap-2 py-1.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {item.status === 'success' ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400 shrink-0" />
                    )}
                    <span className="font-mono font-medium text-slate-800 dark:text-slate-200 truncate">
                      {item.org}
                    </span>
                  </div>
                  {item.status === 'success' ? (
                    <span className="font-mono text-emerald-700 dark:text-emerald-400 shrink-0">
                      {item.state || 'pending'}
                    </span>
                  ) : (
                    <span
                      className="text-red-600 dark:text-red-400 truncate max-w-[180px]"
                      title={item.message}
                    >
                      {item.message}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
