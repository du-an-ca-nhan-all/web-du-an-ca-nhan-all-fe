import { Loader2, Square, UserPlus } from 'lucide-react';
import type { OrgMode } from './types';

interface AutoInviteModalFooterProps {
  submitting: boolean;
  stopping: boolean;
  orgMode: OrgMode;
  selectedMultiCount: number;
  submitDisabled: boolean;
  onStop: () => void;
  onClose: () => void;
}

export function AutoInviteModalFooter({
  submitting,
  stopping,
  orgMode,
  selectedMultiCount,
  submitDisabled,
  onStop,
  onClose,
}: AutoInviteModalFooterProps) {
  return (
    <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-3.5 shrink-0">
      {submitting && orgMode === 'multiple' ? (
        <button
          type="button"
          onClick={onStop}
          disabled={stopping}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 disabled:opacity-50 transition-colors"
        >
          <Square className="h-3.5 w-3.5" />
          {stopping ? 'Đang dừng...' : 'Dừng gửi'}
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
            disabled={submitDisabled}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2 text-xs font-medium text-white disabled:opacity-50 transition-colors"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <UserPlus className="h-3.5 w-3.5" />
            )}
            {submitting
              ? 'Đang gửi lời mời...'
              : orgMode === 'multiple'
                ? `Gửi lời mời (${selectedMultiCount} Org)`
                : 'Gửi lời mời'}
          </button>
        </>
      )}
    </div>
  );
}
