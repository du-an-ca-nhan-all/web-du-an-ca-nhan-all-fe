import { GitFork, Loader2, Square } from 'lucide-react';
import type { ForkBatchState } from './types';

interface ForkModalFooterProps {
  submitting: boolean;
  stoppingForkBatch: boolean;
  activeOrg: string;
  parsedForkCount: number;
  forkBatchState: ForkBatchState | null;
  onStopBatchFork: () => void;
  onClose: () => void;
}

export function ForkModalFooter({
  submitting,
  stoppingForkBatch,
  activeOrg,
  parsedForkCount,
  forkBatchState,
  onStopBatchFork,
  onClose,
}: ForkModalFooterProps) {
  return (
    <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-3.5 shrink-0">
      {submitting && forkBatchState && forkBatchState.total > 1 ? (
        <button
          type="button"
          onClick={onStopBatchFork}
          disabled={stoppingForkBatch}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 disabled:opacity-50 transition-colors"
        >
          <Square className="h-3.5 w-3.5" />
          {stoppingForkBatch ? 'Đang dừng...' : 'Dừng tạo hàng loạt'}
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            Đóng
          </button>
          <button
            type="submit"
            disabled={submitting || !activeOrg}
            className="cursor-pointer inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2 text-xs font-medium text-white disabled:opacity-60 transition-colors"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <GitFork className="h-3.5 w-3.5" />
            )}
            {submitting
              ? forkBatchState && forkBatchState.total > 1
                ? `Đang tạo ${forkBatchState.completed}/${forkBatchState.total}...`
                : 'Đang tạo Fork...'
              : parsedForkCount > 1
                ? `Tạo ${parsedForkCount} Repository`
                : 'Tạo Repository'}
          </button>
        </>
      )}
    </div>
  );
}
