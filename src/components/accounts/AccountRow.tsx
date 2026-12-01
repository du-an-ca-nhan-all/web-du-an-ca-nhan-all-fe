import { ChevronRight, ShieldCheck } from 'lucide-react';
import type { AccountResponse } from '../../types/api';
import { formatShortDate, getStatusDisplay } from '../../utils/format';

interface AccountRowProps {
  account: AccountResponse;
  onSelect: (account: AccountResponse) => void;
}

export function AccountRow({ account, onSelect }: AccountRowProps) {
  const statusInfo = getStatusDisplay(account.status);
  const rolePairs = Object.entries(account.serviceRoles || {});

  return (
    <tr
      onClick={() => onSelect(account)}
      className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/45 transition-colors"
    >
      <td className="py-3 pl-5 pr-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
        {account.id}
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
            {account.username}
          </span>
          {account.isSuperAdmin && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap">
              <ShieldCheck className="h-3.5 w-3.5" />
              Super Admin
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate max-w-xs">
          {[account.fullName, account.email].filter(Boolean).join(' · ') ||
            'Chưa có thông tin bổ sung'}
        </p>
      </td>
      <td className="py-3 px-4 whitespace-nowrap">
        <span className={`font-medium ${statusInfo.textClass}`}>{statusInfo.label}</span>
      </td>
      <td className="py-3 px-4">
        {rolePairs.length === 0 ? (
          <span className="text-slate-400 dark:text-slate-500">
            {account.isSuperAdmin ? 'Toàn quyền SUPER_ADMIN' : 'Chưa gán dịch vụ'}
          </span>
        ) : (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-slate-700 dark:text-slate-300">
            {rolePairs.slice(0, 3).map(([svc, role], idx) => (
              <span key={svc} className="inline-flex items-center gap-1">
                {idx > 0 && (
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600 mr-1">
                    /
                  </span>
                )}
                <span className="text-slate-500 dark:text-slate-400">{svc}:</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">{role}</span>
              </span>
            ))}
            {rolePairs.length > 3 && (
              <span className="text-slate-500 dark:text-slate-400">
                +{rolePairs.length - 3} dịch vụ khác
              </span>
            )}
          </div>
        )}
      </td>
      <td className="py-3 px-4 font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
        {formatShortDate(account.createdAt)}
      </td>
      <td className="py-3 pl-4 pr-5 text-right whitespace-nowrap">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(account);
          }}
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
        >
          Phân quyền
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </td>
    </tr>
  );
}
