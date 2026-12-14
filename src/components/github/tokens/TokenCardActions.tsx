import {
  Activity,
  Building2,
  Gauge,
  Loader2,
  Mail,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
} from 'lucide-react';

interface TokenCardActionsProps {
  id: string;
  isBusy: boolean;
  isSyncing: boolean;
  isCheckingStatus: boolean;
  isCheckingRateLimit: boolean;
  isDeleting: boolean;
  isConfirming: boolean;
  pendingInvitationCount?: number;
  onImportOrgs: () => void;
  onInviteMember: () => void;
  onOpenInvitations: () => void;
  onCheckAccess: () => void;
  onCheckStatus: () => void;
  onCheckRateLimit: () => void;
  onSyncAccount: () => void;
  onRequestDelete: () => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
}

export function TokenCardActions({
  id,
  isBusy,
  isSyncing,
  isCheckingStatus,
  isCheckingRateLimit,
  isDeleting,
  isConfirming,
  pendingInvitationCount,
  onImportOrgs,
  onInviteMember,
  onOpenInvitations,
  onCheckAccess,
  onCheckStatus,
  onCheckRateLimit,
  onSyncAccount,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}: TokenCardActionsProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={isBusy || !id}
          onClick={onImportOrgs}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50 transition-colors"
        >
          <Building2 className="h-3.5 w-3.5" />
          Import Org
        </button>

        <button
          type="button"
          disabled={isBusy || !id}
          onClick={onInviteMember}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          <UserPlus className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          Mời thành viên
        </button>

        <button
          type="button"
          disabled={isBusy || !id}
          onClick={onOpenInvitations}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          <Mail className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          <span>Lời mời Org</span>
          {id && pendingInvitationCount !== undefined && pendingInvitationCount > 0 && (
            <span className="rounded-full bg-amber-100 dark:bg-amber-950/70 px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums text-amber-800 dark:text-amber-300">
              {pendingInvitationCount}
            </span>
          )}
        </button>

        <button
          type="button"
          disabled={isBusy || !id}
          onClick={onCheckAccess}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
          Kiểm tra quyền
        </button>

        <button
          type="button"
          disabled={isBusy || !id}
          onClick={onCheckStatus}
          title="Kiểm tra trạng thái tài khoản GitHub (ACTIVE, LOCKED, INVALID_TOKEN...)"
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          {isCheckingStatus ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-teal-600 dark:text-teal-400" />
          ) : (
            <Activity className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
          )}
          {isCheckingStatus ? 'Đang kiểm tra...' : 'Kiểm tra status'}
        </button>

        <button
          type="button"
          disabled={isBusy || !id}
          onClick={onCheckRateLimit}
          title="Kiểm tra số lượt gọi GitHub API còn lại theo giờ/phút (không trừ quota)"
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          {isCheckingRateLimit ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-600 dark:text-sky-400" />
          ) : (
            <Gauge className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
          )}
          {isCheckingRateLimit ? 'Đang đo lượt...' : 'Lượt gọi còn lại'}
        </button>

        <button
          type="button"
          disabled={isBusy || !id}
          onClick={onSyncAccount}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          {isSyncing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <UserCheck className="h-3.5 w-3.5" />
          )}
          Sync
        </button>
      </div>

      {id &&
        (isConfirming ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={onConfirmDelete}
              disabled={isDeleting}
              className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-red-600 hover:bg-red-700 px-2.5 py-1 text-xs font-medium text-white disabled:opacity-60 transition-colors"
            >
              {isDeleting && <Loader2 className="h-3 w-3 animate-spin" />}
              Xác nhận xóa
            </button>
            <button
              type="button"
              onClick={onCancelDelete}
              disabled={isDeleting}
              className="cursor-pointer rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              Hủy
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={isBusy}
            onClick={onRequestDelete}
            className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/35 disabled:opacity-50 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Xóa
          </button>
        ))}
    </div>
  );
}
