import { CheckCircle2, ExternalLink, Loader2, XCircle } from 'lucide-react';
import type { BatchItemResult, BatchTargetRepo } from './types';

interface BatchTargetListProps {
  targets: BatchTargetRepo[];
  selectedKeys: Set<string>;
  selectedCount: number;
  allSelected: boolean;
  results: Record<string, BatchItemResult>;
  runningTargetKey: string | null;
  running: boolean;
  onToggleAll: () => void;
  onToggleOne: (key: string) => void;
}

export function BatchTargetList({
  targets,
  selectedKeys,
  selectedCount,
  allSelected,
  results,
  runningTargetKey,
  running,
  onToggleAll,
  onToggleOne,
}: BatchTargetListProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 px-4 py-2.5 text-xs">
        <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={allSelected}
            disabled={running || targets.length === 0}
            onChange={onToggleAll}
            className="h-3.5 w-3.5 rounded border-slate-300 dark:border-slate-700 accent-blue-600"
          />
          <span>
            Chọn tất cả ({selectedCount}/{targets.length})
          </span>
        </label>
        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          Trạng thái thực thi
        </span>
      </div>

      {targets.length === 0 ? (
        <div className="px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Tất cả repository trong phạm vi hiện tại đều đã có domain.
        </div>
      ) : (
        <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
          {targets.map((item) => {
            const checked = selectedKeys.has(item.key);
            const res = results[item.key];
            const isCurrent = runningTargetKey === item.key;

            return (
              <div
                key={item.key}
                className={`flex items-center justify-between gap-3 px-4 py-2.5 text-xs transition-colors ${
                  isCurrent ? 'bg-blue-50/60 dark:bg-blue-950/25' : ''
                }`}
              >
                <label className="flex min-w-0 items-start gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={running}
                    onChange={() => onToggleOne(item.key)}
                    className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 dark:border-slate-700 accent-blue-600 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-mono font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.repoName}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.fullRepository}
                    </p>
                    {res?.status === 'error' && res.message && (
                      <p className="mt-0.5 text-[11px] text-red-700 dark:text-red-400 break-words">
                        {res.message}
                      </p>
                    )}
                  </div>
                </label>

                <div className="shrink-0 text-right">
                  {!res ? (
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">
                      {checked ? 'Sẵn sàng' : 'Không chọn'}
                    </span>
                  ) : res.status === 'pending' ? (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Đang chờ...
                    </span>
                  ) : res.status === 'running' ? (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Đang cấu hình...
                    </span>
                  ) : res.status === 'success' ? (
                    <div className="inline-flex flex-col items-end">
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Thành công
                      </span>
                      {res.domainUrl && (
                        <a
                          href={res.domainUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          <span>{res.cname || res.domainUrl}</span>
                          <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                        </a>
                      )}
                    </div>
                  ) : res.status === 'error' ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-red-700 dark:text-red-400">
                      <XCircle className="h-3.5 w-3.5" />
                      Thất bại
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Đã bỏ qua
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
