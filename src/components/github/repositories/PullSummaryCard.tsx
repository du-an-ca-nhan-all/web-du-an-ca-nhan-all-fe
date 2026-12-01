import { X } from 'lucide-react';
import type { GitHubPullRepoDomainResponse } from '../../../api';
import { buildDomainHref } from '../../../utils/github';

export interface PullSummaryData {
  scopeLabel: string;
  items: GitHubPullRepoDomainResponse[];
}

interface PullSummaryCardProps {
  pullSummary: PullSummaryData;
  onDismiss: () => void;
}

export function PullSummaryCard({ pullSummary, onDismiss }: PullSummaryCardProps) {
  const updatedCount = pullSummary.items.filter((item) => item.updated).length;

  return (
    <section className="overflow-hidden rounded-xl border border-blue-200 dark:border-blue-900/60 bg-white dark:bg-[#0F172A]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-blue-50/50 dark:bg-blue-950/25 px-5 py-3">
        <div>
          <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
            Kết quả đồng bộ domain · {pullSummary.scopeLabel}
          </h3>
          <p className="mt-0.5 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
            Đã kiểm tra {pullSummary.items.length} repo · Cập nhật mới {updatedCount} bản ghi
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Đóng kết quả đồng bộ"
          className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      {pullSummary.items.length > 0 && (
        <div className="max-h-48 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
          {pullSummary.items.map((item, idx) => {
            const currentHref = buildDomainHref(item.currentDomain);
            return (
              <div
                key={item.fullRepository || item.repoName || idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="font-mono font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {item.repoName || item.fullRepository}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {currentHref ? (
                      <a
                        href={currentHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        {item.currentDomain}
                      </a>
                    ) : (
                      'Không tìm thấy domain trên GitHub'
                    )}
                  </p>
                </div>
                <span
                  className={`text-[11px] font-medium whitespace-nowrap shrink-0 ${
                    item.updated
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {item.updated ? 'Đã cập nhật' : 'Không thay đổi'}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
