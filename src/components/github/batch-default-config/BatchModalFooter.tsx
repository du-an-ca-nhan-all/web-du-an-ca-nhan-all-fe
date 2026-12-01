import { Play, RotateCcw, Square } from 'lucide-react';

interface BatchModalFooterProps {
  running: boolean;
  stopping: boolean;
  hasFinishedRun: boolean;
  selectedCount: number;
  failedCount: number;
  onStop: () => void;
  onClose: () => void;
  onRetryFailed: () => void;
  onRunSelected: () => void;
}

export function BatchModalFooter({
  running,
  stopping,
  hasFinishedRun,
  selectedCount,
  failedCount,
  onStop,
  onClose,
  onRetryFailed,
  onRunSelected,
}: BatchModalFooterProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 px-6 py-4 shrink-0">
      <div className="text-[11px] text-slate-500 dark:text-slate-400">
        {running
          ? 'Vui lòng giữ hộp thoại mở trong lúc vòng lặp đang chạy.'
          : 'Mỗi repository sẽ được tạo 404.html, CNAME và bật GitHub Pages.'}
      </div>

      <div className="flex items-center gap-2">
        {running ? (
          <button
            type="button"
            onClick={onStop}
            disabled={stopping}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 disabled:opacity-50 transition-colors"
          >
            <Square className="h-3.5 w-3.5" />
            {stopping ? 'Đang dừng...' : 'Dừng vòng lặp'}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              {hasFinishedRun ? 'Đóng' : 'Hủy'}
            </button>

            {hasFinishedRun && failedCount > 0 && (
              <button
                type="button"
                onClick={onRetryFailed}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2 text-xs font-medium text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Chạy lại mục lỗi ({failedCount})
              </button>
            )}

            <button
              type="button"
              disabled={selectedCount === 0}
              onClick={onRunSelected}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2 text-xs font-medium text-white disabled:opacity-50 transition-colors"
            >
              <Play className="h-3.5 w-3.5" />
              {hasFinishedRun
                ? `Chạy lại (${selectedCount} repo)`
                : `Bắt đầu chạy (${selectedCount} repo)`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
