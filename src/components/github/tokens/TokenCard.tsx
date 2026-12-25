import {
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import type {
  GitHubTokenAccountStatusResponse,
  GitHubTokenRateLimitResponse,
  GitHubTokenResponse,
  GitHubOrganizationResponse,
} from '../../../api';
import { formatDateTime } from '../../../utils/format';
import type { TokenAccessCheckCache } from '../TokenAccessCheckModal';
import {
  deriveOrgResultsFromMembers,
  mergeMemberAndLiveOrgResults,
} from '../token-access-check/memberAccess';
import { hasOrgAdminAccess } from '../token-access-check/utils';
import {
  TokenAccountStatusBadge,
  TokenStatusCheckBanner,
} from './tokenAccountStatus';
import { TokenRateLimitCard } from './tokenRateLimit';
import { TokenCardActions } from './TokenCardActions';

interface TokenCardProps {
  item: GitHubTokenResponse;
  isUpdating: boolean;
  isSyncing: boolean;
  isCheckingStatus: boolean;
  isCheckingRateLimit: boolean;
  isBatchBusy: boolean;
  isDeleting: boolean;
  isConfirming: boolean;
  copiedId: string | null;
  organizations: GitHubOrganizationResponse[];
  cachedAccess?: TokenAccessCheckCache;
  statusCheckResult?: GitHubTokenAccountStatusResponse;
  rateLimitResult?: GitHubTokenRateLimitResponse;
  pendingInvitationCount?: number;
  onCopyId: (id: string) => void;
  onToggleFlags: (next: { isActive?: boolean; isSuperToken?: boolean }) => void;
  onImportOrgs: () => void;
  onInviteMember: () => void;
  onOpenInvitations: () => void;
  onCheckAccess: () => void;
  onCheckStatus: () => void;
  onDismissStatusResult: () => void;
  onCheckRateLimit: () => void;
  onDismissRateLimitResult: () => void;
  onSyncAccount: () => void;
  onRequestDelete: () => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
}

export function TokenCard({
  item,
  isUpdating,
  isSyncing,
  isCheckingStatus,
  isCheckingRateLimit,
  isBatchBusy,
  isDeleting,
  isConfirming,
  copiedId,
  organizations,
  cachedAccess,
  statusCheckResult,
  rateLimitResult,
  pendingInvitationCount,
  onCopyId,
  onToggleFlags,
  onImportOrgs,
  onInviteMember,
  onOpenInvitations,
  onCheckAccess,
  onCheckStatus,
  onDismissStatusResult,
  onCheckRateLimit,
  onDismissRateLimitResult,
  onSyncAccount,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}: TokenCardProps) {
  const id = item.id || '';
  const isBusy =
    isUpdating ||
    isSyncing ||
    isCheckingStatus ||
    isCheckingRateLimit ||
    isDeleting ||
    isBatchBusy;
  const effectiveAccountStatus =
    statusCheckResult?.accountStatus ?? item.accountStatus;
  const mergedOrgs = mergeMemberAndLiveOrgResults(
    deriveOrgResultsFromMembers(item, organizations),
    cachedAccess?.orgs
  );
  const checkedOrgs = Object.values(mergedOrgs);
  const checkedRepos = cachedAccess ? Object.values(cachedAccess.repos) : [];
  const hasCachedAccess = checkedOrgs.length > 0 || checkedRepos.length > 0;
  const okOrgsCount = checkedOrgs.filter((o) => hasOrgAdminAccess(o)).length;
  const okReposCount = checkedRepos.filter((r) => r.accessible && r.canPush).length;
  const allCheckedPassed =
    okOrgsCount === checkedOrgs.length && okReposCount === checkedRepos.length;

  return (
    <div className="p-5 hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              {item.accountUsername ? `@${item.accountUsername}` : 'Chưa đồng bộ account'}
            </span>
            {item.accountName && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {item.accountName}
              </span>
            )}
            {item.tokenPreview && (
              <span className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#090D16] px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                {item.tokenPreview}
              </span>
            )}
            <TokenAccountStatusBadge status={effectiveAccountStatus} />
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
            {item.accountEmail && <span>{item.accountEmail}</span>}
            {id && (
              <button
                type="button"
                onClick={() => onCopyId(id)}
                className="cursor-pointer inline-flex items-center gap-1 font-mono hover:text-slate-800 dark:hover:text-slate-200"
                title={`Sao chép UUID: ${id}`}
              >
                <span>ID: {id.slice(0, 8)}…</span>
                {copiedId === id ? (
                  <Check className="h-3 w-3 text-emerald-600" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
            )}
            <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500">
              Tạo: {formatDateTime(item.createdAt)}
            </span>
            {item.expiresAt && (
              <span className="font-mono tabular-nums text-amber-600 dark:text-amber-400">
                Hết hạn: {formatDateTime(item.expiresAt)}
              </span>
            )}
          </div>

          {statusCheckResult && (
            <TokenStatusCheckBanner
              result={statusCheckResult}
              onDismiss={onDismissStatusResult}
            />
          )}

          {rateLimitResult && (
            <TokenRateLimitCard
              result={rateLimitResult}
              isRefreshing={isCheckingRateLimit}
              onRefresh={onCheckRateLimit}
              onDismiss={onDismissRateLimitResult}
            />
          )}

          {hasCachedAccess && (
            <button
              type="button"
              onClick={onCheckAccess}
              className={`cursor-pointer mt-1 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                allCheckedPassed
                  ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/55'
                  : 'border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/35 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/55'
              }`}
            >
              {allCheckedPassed ? (
                <CheckCircle2 className="h-3 w-3 shrink-0" />
              ) : (
                <ShieldAlert className="h-3 w-3 shrink-0" />
              )}
              <span>
                {allCheckedPassed ? 'Đạt kiểm tra' : 'Thiếu quyền'}
                {checkedOrgs.length > 0 ? ` · Org: ${okOrgsCount}/${checkedOrgs.length}` : ''}
                {checkedRepos.length > 0 ? ` · Repo: ${okReposCount}/${checkedRepos.length}` : ''}
              </span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={isBusy || !id}
            onClick={() => onToggleFlags({ isActive: !item.isActive })}
            title="Nhấn để bật/tắt token"
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:opacity-50 ${
              item.isActive
                ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/60'
                : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-700'
            }`}
          >
            {isUpdating ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  item.isActive ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
            )}
            {item.isActive ? 'Đang bật' : 'Đã tắt'}
          </button>

          <button
            type="button"
            disabled={isBusy || !id}
            onClick={() => onToggleFlags({ isSuperToken: !item.isSuperToken })}
            title="Nhấn để bật/tắt quyền Super Token"
            className={`cursor-pointer inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors disabled:opacity-50 ${
              item.isSuperToken
                ? 'border-indigo-200 dark:border-indigo-900/60 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950/60'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Shield className="h-3 w-3" />
            {item.isSuperToken ? 'Super Token' : 'Thường'}
          </button>
        </div>
      </div>

      <TokenCardActions
        id={id}
        isBusy={isBusy}
        isSyncing={isSyncing}
        isCheckingStatus={isCheckingStatus}
        isCheckingRateLimit={isCheckingRateLimit}
        isDeleting={isDeleting}
        isConfirming={isConfirming}
        pendingInvitationCount={pendingInvitationCount}
        onImportOrgs={onImportOrgs}
        onInviteMember={onInviteMember}
        onOpenInvitations={onOpenInvitations}
        onCheckAccess={onCheckAccess}
        onCheckStatus={onCheckStatus}
        onCheckRateLimit={onCheckRateLimit}
        onSyncAccount={onSyncAccount}
        onRequestDelete={onRequestDelete}
        onConfirmDelete={onConfirmDelete}
        onCancelDelete={onCancelDelete}
      />
    </div>
  );
}
