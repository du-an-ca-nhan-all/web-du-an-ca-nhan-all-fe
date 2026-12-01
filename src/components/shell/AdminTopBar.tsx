import { Menu, Plus, RefreshCw } from 'lucide-react';
import type { AdminModuleId } from '../../config/modules';

interface AdminTopBarProps {
  activeModuleId: AdminModuleId;
  breadcrumb: string;
  isRefreshing: boolean;
  onOpenMobileMenu: () => void;
  onRefresh: () => void;
  onOpenCreateAccount: () => void;
}

export function AdminTopBar({
  activeModuleId,
  breadcrumb,
  isRefreshing,
  onOpenMobileMenu,
  onRefresh,
  onOpenCreateAccount,
}: AdminTopBarProps) {
  const showRefresh = activeModuleId === 'accounts' || activeModuleId === 'roles';
  const showCreateAccount = activeModuleId === 'accounts';

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-xs px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Mở menu điều hướng"
          className="lg:hidden rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
        >
          <Menu className="h-4 w-4" />
        </button>
        <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
          {breadcrumb}
        </p>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {showRefresh && (
          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Làm mới</span>
          </button>
        )}

        {showCreateAccount && (
          <button
            type="button"
            onClick={onOpenCreateAccount}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-1.5 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Tạo tài khoản
          </button>
        )}
      </div>
    </header>
  );
}
