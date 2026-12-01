import { ArrowRight } from 'lucide-react';

interface ServiceRolesTableProps {
  serviceEntries: [string, string[]][];
  accountCountsByService: Record<string, number>;
  isLoading: boolean;
  activeServerQuery: string;
  onResetQuery: () => void;
  onJumpToServiceAccounts: (serviceCode: string) => void;
}

export function ServiceRolesTable({
  serviceEntries,
  accountCountsByService,
  isLoading,
  activeServerQuery,
  onResetQuery,
  onJumpToServiceAccounts,
}: ServiceRolesTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-xs font-medium text-slate-600 dark:text-slate-400">
              <th className="py-3 pl-5 pr-4 whitespace-nowrap">Mã dịch vụ (serviceCode)</th>
              <th className="py-3 px-4 whitespace-nowrap">Danh sách vai trò hợp lệ</th>
              <th className="py-3 px-4 text-right whitespace-nowrap">Số tài khoản đang giữ quyền</th>
              <th className="py-3 pl-4 pr-5 text-right whitespace-nowrap">Liên kết nhanh</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, idx) => (
                <tr key={idx} className="h-[52px]">
                  <td className="py-3 pl-5 pr-4">
                    <div className="h-3.5 w-36 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3.5 w-60 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="ml-auto h-3.5 w-10 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                  <td className="py-3 pl-4 pr-5 text-right">
                    <div className="ml-auto h-3.5 w-24 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                </tr>
              ))
            ) : serviceEntries.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center">
                  <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {activeServerQuery
                      ? `Không tìm thấy cấu hình role cho "${activeServerQuery}"`
                      : 'Danh mục role theo dịch vụ đang trống'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {activeServerQuery
                      ? 'Kiểm tra lại chính tả mã serviceCode hoặc xóa điều kiện truy vấn.'
                      : 'Backend chưa trả về mã dịch vụ nào trong endpoint /v1/account/roles.'}
                  </p>
                  {activeServerQuery && (
                    <button
                      type="button"
                      onClick={onResetQuery}
                      className="mt-4 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      Hiển thị toàn bộ dịch vụ
                    </button>
                  )}
                </td>
              </tr>
            ) : (
              serviceEntries.map(([serviceCode, roles]) => {
                const assignedCount = accountCountsByService[serviceCode] || 0;
                return (
                  <tr
                    key={serviceCode}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/45 transition-colors"
                  >
                    <td className="py-3.5 pl-5 pr-4 font-mono font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {serviceCode}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                      {Array.isArray(roles) && roles.length > 0 ? (
                        roles.join(' · ')
                      ) : (
                        <span className="font-sans text-slate-400">Chưa khai báo role</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {assignedCount}
                    </td>
                    <td className="py-3.5 pl-4 pr-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onJumpToServiceAccounts(serviceCode)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                      >
                        Xem tài khoản
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
