import { ShieldCheck } from 'lucide-react';
import type { AccountResponse } from '../../../types/api';
import { formatDateTime, getStatusDisplay } from '../../../utils/format';

interface AccountProfileCardProps {
  detail: AccountResponse;
}

export function AccountProfileCard({ detail }: AccountProfileCardProps) {
  const statusInfo = getStatusDisplay(detail.status);

  return (
    <section className="space-y-3">
      <h3 className="font-display text-xs font-semibold text-slate-500 dark:text-slate-400">
        Thông tin tài khoản
      </h3>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 border-y border-slate-200 dark:border-slate-800 py-4 text-sm">
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Tên đăng nhập</dt>
          <dd className="mt-0.5 font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
            {detail.username}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Trạng thái</dt>
          <dd className={`mt-0.5 text-xs font-semibold ${statusInfo.textClass}`}>
            {statusInfo.label} ({detail.status})
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Họ và tên</dt>
          <dd className="mt-0.5 text-xs text-slate-900 dark:text-slate-100">
            {detail.fullName || 'Chưa cập nhật'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Email</dt>
          <dd className="mt-0.5 text-xs text-slate-900 dark:text-slate-100 break-all">
            {detail.email || 'Chưa cập nhật'}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Cấp độ hệ thống</dt>
          <dd className="mt-0.5 text-xs font-medium text-slate-900 dark:text-slate-100">
            {detail.isSuperAdmin ? (
              <span className="inline-flex items-center gap-1.5 text-blue-700 dark:text-blue-400 font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" />
                Super Admin (Toàn quyền)
              </span>
            ) : (
              'Tài khoản tiêu chuẩn'
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 dark:text-slate-400">Thời gian tạo</dt>
          <dd className="mt-0.5 font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
            {formatDateTime(detail.createdAt)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
