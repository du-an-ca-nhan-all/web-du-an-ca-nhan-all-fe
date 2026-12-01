import { ArrowDown, ArrowUp, Plus } from 'lucide-react';
import type { AccountResponse } from '../../types/api';
import { AccountRow } from './AccountRow';
import type { SortDirection, SortField } from './accountViewUtils';

interface AccountsTableProps {
  accounts: AccountResponse[];
  filteredAccounts: AccountResponse[];
  loading: boolean;
  sortField: SortField;
  sortDir: SortDirection;
  hasActiveFilters: boolean;
  onToggleSort: (field: SortField) => void;
  onSelectAccount: (account: AccountResponse) => void;
  onClearFilters: () => void;
  onOpenCreate: () => void;
}

export function AccountsTable({
  accounts,
  filteredAccounts,
  loading,
  sortField,
  sortDir,
  hasActiveFilters,
  onToggleSort,
  onSelectAccount,
  onClearFilters,
  onOpenCreate,
}: AccountsTableProps) {
  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return null;
    return sortDir === 'asc' ? (
      <ArrowUp className="h-3 w-3 inline-block ml-1" />
    ) : (
      <ArrowDown className="h-3 w-3 inline-block ml-1" />
    );
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-xs font-medium text-slate-600 dark:text-slate-400">
              <th className="py-3 pl-5 pr-3 w-20 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => onToggleSort('id')}
                  className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                >
                  ID
                  {renderSortIcon('id')}
                </button>
              </th>
              <th className="py-3 px-4 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => onToggleSort('username')}
                  className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                >
                  Tài khoản
                  {renderSortIcon('username')}
                </button>
              </th>
              <th className="py-3 px-4 whitespace-nowrap">Trạng thái</th>
              <th className="py-3 px-4 whitespace-nowrap">Phân quyền dịch vụ</th>
              <th className="py-3 px-4 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => onToggleSort('createdAt')}
                  className="inline-flex items-center hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                >
                  Ngày tạo
                  {renderSortIcon('createdAt')}
                </button>
              </th>
              <th className="py-3 pl-4 pr-5 text-right whitespace-nowrap">Thao tác</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
            {loading && accounts.length === 0 ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <tr key={idx} className="h-[52px]">
                  <td className="py-3 pl-5 pr-3 text-right">
                    <div className="ml-auto h-3.5 w-8 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="space-y-1.5">
                      <div className="h-3.5 w-32 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                      <div className="h-3 w-48 rounded bg-slate-100 dark:bg-slate-800/60 animate-pulse" />
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3.5 w-20 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3.5 w-44 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3.5 w-20 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                  <td className="py-3 pl-4 pr-5 text-right">
                    <div className="ml-auto h-3.5 w-16 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                </tr>
              ))
            ) : filteredAccounts.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-14 text-center">
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {hasActiveFilters
                      ? 'Không tìm thấy tài khoản khớp bộ lọc'
                      : 'Chưa có tài khoản nào trong hệ thống'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {hasActiveFilters
                      ? 'Thử điều chỉnh từ khóa tìm kiếm hoặc bỏ chọn bộ lọc dịch vụ/trạng thái.'
                      : 'Bắt đầu bằng cách tạo tài khoản mới qua API đăng ký trung tâm.'}
                  </p>
                  <div className="mt-4 flex items-center justify-center gap-2.5">
                    {hasActiveFilters ? (
                      <button
                        type="button"
                        onClick={onClearFilters}
                        className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                      >
                        Xóa toàn bộ bộ lọc
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onOpenCreate}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-medium text-white transition-colors"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Tạo tài khoản mới
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              filteredAccounts.map((acc) => (
                <AccountRow key={acc.id} account={acc} onSelect={onSelectAccount} />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer summary */}
      <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 px-5 py-3 text-xs text-slate-500 dark:text-slate-400">
        <span className="tabular-nums">
          Hiển thị{' '}
          <strong className="font-semibold text-slate-800 dark:text-slate-200">
            {filteredAccounts.length}
          </strong>{' '}
          / {accounts.length} tài khoản
        </span>
        <span className="hidden sm:inline">
          Nhấp vào bất kỳ dòng nào để xem chi tiết &amp; gán quyền
        </span>
      </div>
    </div>
  );
}
