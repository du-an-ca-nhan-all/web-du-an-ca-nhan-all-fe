import { Loader2, Trash2 } from 'lucide-react';

interface AccountRolesSectionProps {
  isSuperAdmin: boolean;
  roleEntries: [string, string][];
  confirmRemoveService: string | null;
  removingService: string | null;
  onEditRole: (serviceCode: string, role: string) => void;
  onRequestRemove: (serviceCode: string) => void;
  onCancelRemove: () => void;
  onConfirmRemove: (serviceCode: string) => void;
}

export function AccountRolesSection({
  isSuperAdmin,
  roleEntries,
  confirmRemoveService,
  removingService,
  onEditRole,
  onRequestRemove,
  onCancelRemove,
  onConfirmRemove,
}: AccountRolesSectionProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xs font-semibold text-slate-500 dark:text-slate-400">
          Vai trò theo dịch vụ ({roleEntries.length})
        </h3>
        {isSuperAdmin && (
          <span className="text-xs text-blue-600 dark:text-blue-400">
            Mặc định có quyền SUPER_ADMIN ở mọi dịch vụ
          </span>
        )}
      </div>

      {roleEntries.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 dark:border-slate-700 px-4 py-6 text-center">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Tài khoản này chưa được gán vai trò cụ thể trên dịch vụ nào.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {roleEntries.map(([serviceCode, role]) => {
            const isConfirming = confirmRemoveService === serviceCode;
            const isRemoving = removingService === serviceCode;
            return (
              <div
                key={serviceCode}
                className="flex items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-[#0F172A]"
              >
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {serviceCode}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    Vai trò:{' '}
                    <span className="font-mono font-medium text-blue-700 dark:text-blue-400">
                      {role}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isConfirming ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onConfirmRemove(serviceCode)}
                        disabled={isRemoving}
                        className="inline-flex items-center gap-1 rounded-md bg-red-600 hover:bg-red-700 px-2.5 py-1.5 text-xs font-medium text-white disabled:opacity-60 transition-colors whitespace-nowrap"
                      >
                        {isRemoving && <Loader2 className="h-3 w-3 animate-spin" />}
                        Xác nhận gỡ
                      </button>
                      <button
                        type="button"
                        onClick={onCancelRemove}
                        disabled={isRemoving}
                        className="rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                      >
                        Hủy
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onEditRole(serviceCode, role)}
                        className="rounded-md border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                      >
                        Đổi role
                      </button>
                      <button
                        type="button"
                        onClick={() => onRequestRemove(serviceCode)}
                        aria-label={`Gỡ quyền trên ${serviceCode}`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors whitespace-nowrap"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Gỡ
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
