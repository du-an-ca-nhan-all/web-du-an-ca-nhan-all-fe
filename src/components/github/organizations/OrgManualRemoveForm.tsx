import type { FormEvent } from 'react';
import { Loader2, UserMinus } from 'lucide-react';

interface OrgManualRemoveFormProps {
  username: string;
  isRemoving: boolean;
  onUsernameChange: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
  onCancel: () => void;
}

export function OrgManualRemoveForm({
  username,
  isRemoving,
  onUsernameChange,
  onSubmit,
  onCancel,
}: OrgManualRemoveFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20 p-3"
    >
      <input
        type="text"
        required
        value={username}
        onChange={(e) => onUsernameChange(e.target.value)}
        placeholder="Nhập GitHub username cần xoá hoặc hủy lời mời đang chờ..."
        disabled={isRemoving}
        className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-red-500 focus:outline-none disabled:opacity-60"
      />
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="submit"
          disabled={isRemoving || !username.trim()}
          className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-red-600 hover:bg-red-700 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50 transition-colors"
        >
          {isRemoving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <UserMinus className="h-3.5 w-3.5" />
          )}
          Xác nhận xoá
        </button>
        <button
          type="button"
          disabled={isRemoving}
          onClick={onCancel}
          className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          Hủy
        </button>
      </div>
    </form>
  );
}
