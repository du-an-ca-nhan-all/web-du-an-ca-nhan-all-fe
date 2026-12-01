import { ShieldAlert } from 'lucide-react';

interface TokenAccessModalFooterProps {
  isRunning: boolean;
  onClose: () => void;
}

export function TokenAccessModalFooter({
  isRunning,
  onClose,
}: TokenAccessModalFooterProps) {
  return (
    <div className="flex items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-3.5">
      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
        <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
        <span>
          Chế độ &ldquo;Kiểm tra tất cả&rdquo; gọi tuần tự từng API riêng trên trình duyệt và có thể dừng bất kỳ lúc nào.
        </span>
      </div>
      <button
        type="button"
        onClick={onClose}
        disabled={isRunning}
        className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shrink-0"
      >
        Đóng
      </button>
    </div>
  );
}
