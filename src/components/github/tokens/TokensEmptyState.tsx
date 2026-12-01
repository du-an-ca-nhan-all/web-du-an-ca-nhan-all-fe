import { ExternalLink, KeyRound, Plus } from 'lucide-react';
import { GITHUB_QUICK_CREATE_TOKEN_URL } from '../AddTokenModal';

interface TokensEmptyStateProps {
  hasTokens: boolean;
  superTokenOnly: boolean;
  onOpenAddModal: () => void;
}

export function TokensEmptyState({
  hasTokens,
  superTokenOnly,
  onOpenAddModal,
}: TokensEmptyStateProps) {
  return (
    <div className="px-6 py-14 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400">
        <KeyRound className="h-5 w-5" />
      </div>
      <p className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
        {!hasTokens
          ? superTokenOnly
            ? 'Chưa có Super Token nào'
            : 'Chưa có GitHub Token nào'
          : 'Không có token nào khớp tìm kiếm'}
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {!hasTokens
          ? 'Thêm GitHub Token để import Organization và quản lý repository.'
          : 'Thử xóa từ khóa tìm kiếm hoặc chuyển bộ lọc.'}
      </p>
      {!hasTokens && !superTokenOnly && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <a
            href={GITHUB_QUICK_CREATE_TOKEN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <ExternalLink className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            Tạo nhanh trên GitHub
          </a>
          <button
            type="button"
            onClick={onOpenAddModal}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs font-medium text-white transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm Token đầu tiên
          </button>
        </div>
      )}
    </div>
  );
}
