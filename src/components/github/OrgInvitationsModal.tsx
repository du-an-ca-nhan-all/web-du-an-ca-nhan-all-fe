import { AlertCircle, CheckCheck, Loader2, Mail, X } from 'lucide-react';
import type { GitHubTokenResponse } from '../../api';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { InvitationRow } from './org-invitations/InvitationRow';
import { InvitationsToolbar } from './org-invitations/InvitationsToolbar';
import { useOrgInvitations } from './org-invitations/useOrgInvitations';

interface OrgInvitationsModalProps {
  token: GitHubTokenResponse | null;
  onClose: () => void;
  onPendingCountUpdated?: (tokenId: string, pendingCount: number) => void;
  onMembershipChanged?: () => void;
  onAuthFailure: (message: string) => void;
}

export function OrgInvitationsModal({
  token,
  onClose,
  onPendingCountUpdated,
  onMembershipChanged,
  onAuthFailure,
}: OrgInvitationsModalProps) {
  const {
    stateFilter,
    invitations,
    loading,
    error,
    search,
    setSearch,
    actingKey,
    confirmDeclineOrg,
    setConfirmDeclineOrg,
    acceptingAll,
    actionError,
    pendingInvitations,
    visibleInvitations,
    isBusy,
    loadInvitations,
    handleStateFilterChange,
    handleRespond,
    handleAcceptAllPending,
  } = useOrgInvitations({
    token,
    onPendingCountUpdated,
    onMembershipChanged,
    onAuthFailure,
  });

  useEscapeKey(Boolean(token) && !isBusy, onClose);

  if (!token) return null;

  const tokenLabel = token.accountUsername
    ? `@${token.accountUsername}`
    : token.accountName || token.tokenPreview || token.id;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
      onClick={() => {
        if (!isBusy) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="org-invitations-modal-title"
        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0">
              <Mail className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3
                id="org-invitations-modal-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
              >
                Lời mời Organization · {tokenLabel}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                Xem và đồng ý hoặc từ chối lời mời tham gia GitHub Organization
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Đóng hộp thoại"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-50 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Toolbar */}
        <InvitationsToolbar
          search={search}
          onSearchChange={setSearch}
          stateFilter={stateFilter}
          onStateFilterChange={handleStateFilterChange}
          loading={loading}
          isBusy={isBusy}
          onRefresh={() => void loadInvitations(stateFilter)}
        />

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {(error || actionError) && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-900 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{actionError || error}</span>
            </div>
          )}

          {/* Bulk accept bar when multiple pending invitations exist */}
          {!loading && pendingInvitations.length > 1 && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/25 px-4 py-2.5">
              <span className="text-xs text-emerald-900 dark:text-emerald-200">
                Có <strong className="font-mono">{pendingInvitations.length}</strong> lời mời đang
                chờ xác nhận.
              </span>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleAcceptAllPending()}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {acceptingAll ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCheck className="h-3.5 w-3.5" />
                )}
                {acceptingAll ? 'Đang xử lý...' : `Đồng ý tất cả (${pendingInvitations.length})`}
              </button>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-xs text-slate-500 dark:text-slate-400 gap-2.5">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600 dark:text-blue-400" />
              <span>Đang tải danh sách lời mời từ GitHub...</span>
            </div>
          ) : visibleInvitations.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 py-12 px-4 text-center">
              <Mail className="mx-auto h-5 w-5 text-slate-400" />
              <p className="mt-2 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                {invitations.length === 0
                  ? stateFilter === 'pending'
                    ? 'Không có lời mời nào đang chờ'
                    : stateFilter === 'active'
                      ? 'Chưa tham gia Organization nào'
                      : 'Không có dữ liệu membership nào'
                  : 'Không có kết quả nào khớp từ khóa'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {invitations.length === 0
                  ? 'Khi tài khoản được mời vào GitHub Organization, lời mời sẽ hiển thị tại đây.'
                  : 'Thử xóa từ khóa tìm kiếm hoặc chuyển tab trạng thái.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              {visibleInvitations.map((item) => {
                const org = item.org || '';
                return (
                  <InvitationRow
                    key={`${org}-${item.githubOrgId ?? item.state}`}
                    item={item}
                    actingKey={actingKey}
                    confirmDeclineOrg={confirmDeclineOrg}
                    isBusy={isBusy}
                    onRespond={(targetOrg, action) => void handleRespond(targetOrg, action)}
                    onRequestDecline={setConfirmDeclineOrg}
                    onCancelDecline={() => setConfirmDeclineOrg(null)}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-3.5">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Sau khi đồng ý lời mời, bạn có thể nhấn{' '}
            <strong className="font-medium text-slate-700 dark:text-slate-300">Import Org</strong>{' '}
            để thêm organization vào hệ thống.
          </p>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors shrink-0"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
