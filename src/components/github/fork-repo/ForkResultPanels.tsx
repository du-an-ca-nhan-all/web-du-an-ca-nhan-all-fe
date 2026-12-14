import { CheckCircle2, ExternalLink, Settings2, XCircle } from 'lucide-react';
import { buildGitHubRepoUrl } from '../../../utils/github';
import type { ForkBatchState, LastCreatedRepoInfo } from './types';

interface ForkResultPanelsProps {
  activeOrg: string;
  submitting: boolean;
  stoppingForkBatch: boolean;
  singleResult: LastCreatedRepoInfo | null;
  forkBatchState: ForkBatchState | null;
  onClose: () => void;
  onOpenDefaultConfig: (org: string, repoName: string, currentDomain?: string | null) => void;
}

export function ForkResultPanels({
  activeOrg,
  submitting,
  stoppingForkBatch,
  singleResult,
  forkBatchState,
  onClose,
  onOpenDefaultConfig,
}: ForkResultPanelsProps) {
  return (
    <>
      {/* Single fork success card */}
      {singleResult && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/25 p-4 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2 min-w-0">
              <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                  Tạo repository thành công
                </p>
                <a
                  href={
                    singleResult.result.htmlUrl ||
                    buildGitHubRepoUrl(
                      singleResult.result.fullRepository ||
                        `${singleResult.result.org || activeOrg}/${singleResult.result.repoName || singleResult.submittedName}`
                    )
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex items-center gap-1 font-mono text-xs text-blue-600 dark:text-blue-400 hover:underline break-all"
                >
                  <span>
                    {singleResult.result.fullRepository ||
                      `${singleResult.result.org || activeOrg}/${singleResult.result.repoName || singleResult.submittedName}`}
                  </span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                {singleResult.result.sourceRepo && (
                  <p className="mt-0.5 font-mono text-[11px] text-emerald-700/80 dark:text-emerald-300/80 truncate">
                    Nguồn: {singleResult.result.sourceRepo}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                const org = singleResult.result.org || activeOrg;
                const name = singleResult.result.repoName || singleResult.submittedName;
                onClose();
                onOpenDefaultConfig(org, name, singleResult.result.domain);
              }}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-1.5 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Settings2 className="h-3.5 w-3.5" />
              Gắn domain
            </button>
          </div>
        </div>
      )}

      {/* Batch fork live progress */}
      {forkBatchState && forkBatchState.total > 1 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#090D16] p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {submitting
                ? stoppingForkBatch
                  ? 'Đang dừng sau repo hiện tại...'
                  : `Đang tạo (${forkBatchState.completed}/${forkBatchState.total})`
                : forkBatchState.stopped
                  ? `Đã dừng (${forkBatchState.completed}/${forkBatchState.total})`
                  : `Hoàn tất (${forkBatchState.completed}/${forkBatchState.total})`}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
              OK:{' '}
              <strong className="text-emerald-700 dark:text-emerald-400">
                {forkBatchState.success}
              </strong>{' '}
              · Lỗi:{' '}
              <strong className="text-red-700 dark:text-red-400">{forkBatchState.failed}</strong>
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-200"
              style={{
                width: `${Math.min(100, Math.round((forkBatchState.completed / forkBatchState.total) * 100))}%`,
              }}
            />
          </div>

          {forkBatchState.items.length > 0 && (
            <div className="max-h-40 overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800 text-[11px]">
              {forkBatchState.items.map((item) => {
                const repoHref =
                  item.htmlUrl ||
                  (item.fullRepository ? buildGitHubRepoUrl(item.fullRepository) : null);
                return (
                  <div
                    key={`${item.index}-${item.name}`}
                    className="flex items-center justify-between gap-2 py-1.5"
                  >
                    <div className="min-w-0 flex items-center gap-1.5">
                      {item.status === 'success' ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400 shrink-0" />
                      )}
                      <span className="font-mono text-slate-400 tabular-nums shrink-0">
                        #{item.index}
                      </span>
                      {item.status === 'success' && repoHref ? (
                        <a
                          href={repoHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono font-medium text-blue-600 dark:text-blue-400 hover:underline truncate"
                        >
                          {item.name}
                        </a>
                      ) : (
                        <span className="font-mono text-slate-700 dark:text-slate-300 truncate">
                          {item.name}
                        </span>
                      )}
                    </div>
                    {item.status === 'success' && item.sourceRepo && (
                      <span
                        className="font-mono text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[160px]"
                        title={`Nguồn: ${item.sourceRepo}`}
                      >
                        ← {item.sourceRepo}
                      </span>
                    )}
                    {item.status === 'error' && item.message && (
                      <span
                        className="text-red-600 dark:text-red-400 truncate max-w-[180px]"
                        title={item.message}
                      >
                        {item.message}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </>
  );
}
