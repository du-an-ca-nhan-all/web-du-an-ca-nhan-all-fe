import { ShieldCheck, X } from 'lucide-react';
import type { GitHubTokenResponse } from '../../../api';
import { TokenAccountStatusBadge } from '../tokens/tokenAccountStatus';
import { getTokenLabel } from './utils';

interface TokenAccessModalHeaderProps {
  token: GitHubTokenResponse;
  isRunning: boolean;
  onClose: () => void;
}

export function TokenAccessModalHeader({
  token,
  isRunning,
  onClose,
}: TokenAccessModalHeaderProps) {
  const tokenLabel = getTokenLabel(token);

  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <h3
            id="token-access-check-title"
            className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
          >
            Kiểm tra quyền Đọc / Ghi · {tokenLabel}
          </h3>
          {token.isSuperToken && (
            <span className="rounded-full border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 text-[10px] font-medium text-indigo-700 dark:text-indigo-300">
              Super Token
            </span>
          )}
          <TokenAccountStatusBadge status={token.accountStatus} compact />
        </div>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
          Hiển thị quyền Organization theo Danh sách thành viên đã đồng bộ · Có thể kiểm tra trực tiếp, cấp quyền hoặc rời Org tự động
        </p>
      </div>
      <button
        type="button"
        onClick={onClose}
        disabled={isRunning}
        aria-label="Đóng hộp thoại"
        className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-50 transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
