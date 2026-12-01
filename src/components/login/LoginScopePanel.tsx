import { Lock, ShieldCheck } from 'lucide-react';

export function LoginScopePanel() {
  return (
    <div className="lg:col-span-5 space-y-8 pt-2">
      <div className="space-y-3">
        <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
          Web Du An Ca Nhan · Trung tâm xác thực
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-tight [text-wrap:balance]">
          Quản trị tài khoản và phân quyền đa dịch vụ
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Cổng điều hành tập trung cho toàn bộ hệ sinh thái. Mọi thao tác quản lý người dùng,
          cấp phát và thu hồi vai trò dịch vụ đều đồng bộ trực tiếp qua JWT Bearer API.
        </p>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-4 w-4 text-slate-700 dark:text-slate-300 shrink-0" />
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Giới hạn quyền Super Admin
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Chỉ tài khoản có cờ <span className="font-mono text-slate-800 dark:text-slate-200">isSuperAdmin = true</span> mới
              được phép mở phiên làm việc. Tài khoản thường sẽ bị từ chối tự động sau xác thực.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-4 w-4 text-slate-700 dark:text-slate-300 shrink-0" />
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Phạm vi quản trị hiện tại
            </p>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Danh sách tài khoản · Tạo tài khoản mới · Gán &amp; gỡ Role theo Service · Danh mục Role toàn hệ thống.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
