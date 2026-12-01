import { AlertTriangle, CloudDownload, Loader2 } from 'lucide-react';

interface UnsyncedOrgsCalloutProps {
  unsyncedCount: number;
  pullingAll: boolean;
  isAnyPulling: boolean;
  onPullUnsynced: () => void;
}

export function UnsyncedOrgsCallout({
  unsyncedCount,
  pullingAll,
  isAnyPulling,
  onPullUnsynced,
}: UnsyncedOrgsCalloutProps) {
  if (unsyncedCount <= 0) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/75 dark:bg-amber-950/25 px-4 py-3">
      <div className="flex items-start sm:items-center gap-2.5 min-w-0">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 shrink-0">
          <AlertTriangle className="h-3.5 w-3.5" />
        </div>
        <p className="text-xs text-amber-950 dark:text-amber-200">
          Có <strong className="font-mono font-semibold tabular-nums">{unsyncedCount}</strong>{' '}
          organization chưa đồng bộ account admin (
          <code className="font-mono">owner_account_usernames</code>). Cần pull danh sách thành viên
          để bật tính năng mời, xoá và auto-join tự động.
        </p>
      </div>
      <button
        type="button"
        disabled={isAnyPulling}
        onClick={onPullUnsynced}
        className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-500 px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
      >
        {pullingAll ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <CloudDownload className="h-3.5 w-3.5" />
        )}
        {pullingAll ? 'Đang pull...' : `Pull ${unsyncedCount} org chưa đồng bộ`}
      </button>
    </div>
  );
}
