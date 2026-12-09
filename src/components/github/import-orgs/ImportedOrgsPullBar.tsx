import { CloudDownload, Square, Users } from 'lucide-react';
import type { SyncSummaryState } from '../organizations/types';

interface ImportedOrgsPullBarProps {
  tokenLabel: string;
  targetCount: number;
  totalImportedCount: number;
  isFiltered: boolean;
  pullingAll: boolean;
  stoppingPull: boolean;
  disabled: boolean;
  pullSummary: SyncSummaryState | null;
  onPullAllImported: () => void;
  onStopPull: () => void;
}

export function ImportedOrgsPullBar({
  tokenLabel,
  targetCount,
  totalImportedCount,
  isFiltered,
  pullingAll,
  stoppingPull,
  disabled,
  pullSummary,
  onPullAllImported,
  onStopPull,
}: ImportedOrgsPullBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/25 px-4 py-2.5">
      <div className="flex items-start gap-2 min-w-0">
        <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
        <p className="text-xs text-indigo-950 dark:text-indigo-200">
          {isFiltered ? (
            <>
              Có <strong className="font-mono">{targetCount}</strong>/{totalImportedCount}{' '}
              organization đã import khớp từ khóa.
            </>
          ) : (
            <>
              Có <strong className="font-mono">{totalImportedCount}</strong> organization đã import.
            </>
          )}{' '}
          <span className="text-indigo-700/90 dark:text-indigo-300/90">
            Sử dụng token <span className="font-mono font-medium">{tokenLabel}</span> để pull danh
            sách thành viên.
          </span>
        </p>
      </div>

      {pullingAll ? (
        <button
          type="button"
          disabled={stoppingPull}
          onClick={onStopPull}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/90 dark:bg-red-950/50 px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
        >
          <Square className="h-3 w-3 fill-current" />
          {stoppingPull
            ? 'Đang dừng...'
            : `Dừng (${pullSummary?.completed ?? 0}/${pullSummary?.total ?? targetCount})`}
        </button>
      ) : (
        <button
          type="button"
          disabled={disabled || targetCount === 0}
          onClick={onPullAllImported}
          title={`Pull danh sách thành viên cho ${targetCount} organization đã import bằng token ${tokenLabel}`}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-600 dark:hover:bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
        >
          <CloudDownload className="h-3.5 w-3.5" />
          Pull Danh sách thành viên ({targetCount})
        </button>
      )}
    </div>
  );
}
