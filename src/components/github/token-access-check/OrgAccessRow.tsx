import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  LogOut,
  RefreshCw,
  UserPlus,
  XCircle,
} from 'lucide-react';
import type { GitHubTokenOrgAccessCheckResponse } from '../../../api';
import { hasOrgMembership } from './orgActionUtils';
import type { NormalizedOrgTarget } from './types';
import { buildGitHubOrgUrl, hasOrgAdminAccess } from './utils';

interface OrgAccessRowProps {
  item: NormalizedOrgTarget;
  result?: GitHubTokenOrgAccessCheckResponse;
  isRowChecking: boolean;
  isRowGranting: boolean;
  isRowLeaving: boolean;
  isRunning: boolean;
  onCheckOrg: (orgSlug: string) => void;
  onGrantOrg: (orgSlug: string) => void;
  onLeaveOrg: (orgSlug: string) => void;
}

export function OrgAccessRow({
  item,
  result,
  isRowChecking,
  isRowGranting,
  isRowLeaving,
  isRunning,
  onCheckOrg,
  onGrantOrg,
  onLeaveOrg,
}: OrgAccessRowProps) {
  const isAdmin = hasOrgAdminAccess(result);
  const isNonAdminMember = Boolean(result?.accessible && !isAdmin);
  const canLeave = hasOrgMembership(result);

  return (
    <tr
      className={`transition-colors ${
        isRowLeaving
          ? 'bg-rose-50/50 dark:bg-rose-950/20'
          : isRowGranting
            ? 'bg-emerald-50/50 dark:bg-emerald-950/20'
            : isRowChecking
              ? 'bg-blue-50/50 dark:bg-blue-950/20'
              : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/35'
      }`}
    >
      <td className="py-2.5 pl-4 pr-3 font-mono font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
        <div className="flex items-center gap-2">
          <a
            href={buildGitHubOrgUrl(encodeURIComponent(item.org))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400"
          >
            {item.org}
            <ExternalLink className="h-3 w-3 text-slate-400" />
          </a>
          {item.adminCount === 0 && (
            <span
              title="Chưa đồng bộ admin trong owner_account_usernames. Hãy vào tab Organizations để Pull thành viên trước khi Cấp quyền tự động."
              className="rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 px-1.5 py-0.5 font-sans text-[10px] font-medium text-amber-700 dark:text-amber-300"
            >
              Chưa pull admin
            </span>
          )}
        </div>
      </td>
      <td className="py-2.5 px-3 whitespace-nowrap">
        {isRowLeaving ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
            <Loader2 className="h-3 w-3 animate-spin" />
            Đang rời Org...
          </span>
        ) : isRowGranting ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <Loader2 className="h-3 w-3 animate-spin" />
            Đang cấp quyền...
          </span>
        ) : isRowChecking ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400">
            <Loader2 className="h-3 w-3 animate-spin" />
            Đang kiểm tra...
          </span>
        ) : !result ? (
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            Chưa kiểm tra
          </span>
        ) : isAdmin ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-3 w-3" />
            Có quyền Admin
          </span>
        ) : isNonAdminMember ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
            <AlertTriangle className="h-3 w-3" />
            Chỉ là {result.role || 'member'}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 px-2 py-0.5 text-[11px] font-medium text-red-700 dark:text-red-300">
            <XCircle className="h-3 w-3" />
            Không có quyền
          </span>
        )}
      </td>
      <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
        {result?.role || '—'}
        {result?.state ? ` · ${result.state}` : ''}
      </td>
      <td className="py-2.5 px-3 text-red-600 dark:text-red-400">
        {result?.error || '—'}
      </td>
      <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
        <div className="inline-flex items-center justify-end gap-1.5">
          {result && !isAdmin && (
            <button
              type="button"
              disabled={isRunning}
              onClick={() => onGrantOrg(item.org)}
              title="Tự động đọc admin từ owner_account_usernames của org, tìm token active tương ứng để mời hoặc nâng cấp lên quyền admin và đồng ý luôn"
              className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 disabled:opacity-50 transition-colors"
            >
              {isRowGranting ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <UserPlus className="h-3 w-3" />
              )}
              {isNonAdminMember ? 'Nâng lên Admin' : 'Cấp quyền Admin'}
            </button>
          )}
          {canLeave && (
            <button
              type="button"
              disabled={isRunning}
              onClick={() => onLeaveOrg(item.org)}
              title="Rời khỏi Organization này ngay lập tức (dùng token admin khác của org hoặc tự rời nếu đang là admin)"
              className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 px-2.5 py-1 text-[11px] font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 disabled:opacity-50 transition-colors"
            >
              {isRowLeaving ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <LogOut className="h-3 w-3" />
              )}
              Rời Org
            </button>
          )}
          <button
            type="button"
            disabled={isRunning}
            onClick={() => onCheckOrg(item.org)}
            className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            {isRowChecking ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <RefreshCw className="h-3 w-3" />
            )}
            {result ? 'Kiểm tra lại' : 'Kiểm tra'}
          </button>
        </div>
      </td>
    </tr>
  );
}
