import type { FormEvent } from 'react';
import { AlertCircle, Loader2, Plus } from 'lucide-react';

interface AssignRoleFormProps {
  accountId: number;
  serviceOptions: string[];
  roleOptionsForService: string[];
  useCustomService: boolean;
  selectedService: string;
  customService: string;
  useCustomRole: boolean;
  selectedRole: string;
  customRole: string;
  assigning: boolean;
  assignError: string | null;
  onToggleCustomService: () => void;
  onSelectedServiceChange: (value: string) => void;
  onCustomServiceChange: (value: string) => void;
  onToggleCustomRole: () => void;
  onSelectedRoleChange: (value: string) => void;
  onCustomRoleChange: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
}

export function AssignRoleForm({
  accountId,
  serviceOptions,
  roleOptionsForService,
  useCustomService,
  selectedService,
  customService,
  useCustomRole,
  selectedRole,
  customRole,
  assigning,
  assignError,
  onToggleCustomService,
  onSelectedServiceChange,
  onCustomServiceChange,
  onToggleCustomRole,
  onSelectedRoleChange,
  onCustomRoleChange,
  onSubmit,
}: AssignRoleFormProps) {
  return (
    <section className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-6">
      <div>
        <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
          Gán hoặc cập nhật vai trò dịch vụ
        </h3>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
          Gửi yêu cầu <span className="font-mono">PUT /v1/account/{accountId}/roles</span>. Nếu dịch vụ đã có role, hệ thống sẽ cập nhật sang vai trò mới.
        </p>
      </div>

      {assignError && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{assignError}</span>
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Mã dịch vụ (serviceCode)
            </label>
            {serviceOptions.length > 0 && (
              <button
                type="button"
                onClick={onToggleCustomService}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              >
                {useCustomService ? 'Chọn từ danh mục' : 'Nhập mã tùy chỉnh'}
              </button>
            )}
          </div>

          {useCustomService ? (
            <input
              type="text"
              required
              value={customService}
              onChange={(e) => onCustomServiceChange(e.target.value)}
              placeholder="Ví dụ: VIDEOS_MANAGE"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
            />
          ) : (
            <select
              value={selectedService}
              onChange={(e) => onSelectedServiceChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
            >
              {serviceOptions.map((svc) => (
                <option key={svc} value={svc}>
                  {svc}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Vai trò muốn gán (role)
            </label>
            {roleOptionsForService.length > 0 && (
              <button
                type="button"
                onClick={onToggleCustomRole}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
              >
                {useCustomRole ? 'Chọn từ danh mục' : 'Nhập vai trò khác'}
              </button>
            )}
          </div>

          {useCustomRole || roleOptionsForService.length === 0 ? (
            <input
              type="text"
              required
              value={customRole}
              onChange={(e) => onCustomRoleChange(e.target.value)}
              placeholder="Ví dụ: ADMIN, MODERATOR, VIP, USER"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
            />
          ) : (
            <select
              value={selectedRole}
              onChange={(e) => onSelectedRoleChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
            >
              {roleOptionsForService.map((roleName) => (
                <option key={roleName} value={roleName}>
                  {roleName}
                </option>
              ))}
            </select>
          )}
        </div>

        <button
          type="submit"
          disabled={assigning}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2.5 text-xs font-medium text-white disabled:opacity-60 transition-colors"
        >
          {assigning ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          {assigning ? 'Đang lưu phân quyền...' : 'Lưu phân quyền'}
        </button>
      </form>
    </section>
  );
}
