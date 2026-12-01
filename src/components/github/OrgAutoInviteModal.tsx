import { AlertCircle, UserPlus, X } from 'lucide-react';
import { AutoInviteModalFooter } from './org-auto-invite/AutoInviteModalFooter';
import { AutoInviteModeFields } from './org-auto-invite/AutoInviteModeFields';
import { AutoInviteOrgChecklist } from './org-auto-invite/AutoInviteOrgChecklist';
import { AutoInviteResultPanels } from './org-auto-invite/AutoInviteResultPanels';
import type { OrgAutoInviteModalProps } from './org-auto-invite/types';
import { useOrgAutoInvite } from './org-auto-invite/useOrgAutoInvite';

export function OrgAutoInviteModal({
  open,
  initialOrg,
  organizations,
  tokens,
  onClose,
  onInvited,
  onAuthFailure,
}: OrgAutoInviteModalProps) {
  const {
    targetMode,
    setTargetMode,
    targetTokenId,
    setTargetTokenId,
    targetUsername,
    setTargetUsername,
    orgMode,
    setOrgMode,
    selectedOrg,
    setSelectedOrg,
    selectedMultiOrgs,
    submitting,
    stopping,
    error,
    singleResult,
    batchState,
    validOrgs,
    candidateTokens,
    selectedOrgInfo,
    allMultiSelected,
    toggleMultiOrg,
    toggleAllMultiOrgs,
    handleStop,
    handleSubmit,
  } = useOrgAutoInvite({
    open,
    initialOrg,
    organizations,
    tokens,
    onClose,
    onInvited,
    onAuthFailure,
  });

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="org-auto-invite-title"
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0">
              <UserPlus className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3
                id="org-auto-invite-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
              >
                Mời thành viên vào Organization
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Hệ thống tự động chọn token active của account admin trong Organization để gửi lời mời (member)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Đóng hộp thoại"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-50 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-900 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <AutoInviteModeFields
              targetMode={targetMode}
              targetTokenId={targetTokenId}
              targetUsername={targetUsername}
              candidateTokens={candidateTokens}
              submitting={submitting}
              onTargetModeChange={setTargetMode}
              onTargetTokenIdChange={setTargetTokenId}
              onTargetUsernameChange={setTargetUsername}
            />

            <AutoInviteOrgChecklist
              validOrgs={validOrgs}
              orgMode={orgMode}
              selectedOrg={selectedOrg}
              selectedOrgInfo={selectedOrgInfo}
              selectedMultiOrgs={selectedMultiOrgs}
              allMultiSelected={allMultiSelected}
              submitting={submitting}
              onOrgModeChange={setOrgMode}
              onSelectedOrgChange={setSelectedOrg}
              onToggleMultiOrg={toggleMultiOrg}
              onToggleAllMultiOrgs={toggleAllMultiOrgs}
            />

            <AutoInviteResultPanels
              singleResult={singleResult}
              batchState={batchState}
              submitting={submitting}
              stopping={stopping}
            />
          </div>

          <AutoInviteModalFooter
            submitting={submitting}
            stopping={stopping}
            orgMode={orgMode}
            selectedMultiCount={selectedMultiOrgs.size}
            submitDisabled={submitting || validOrgs.length === 0}
            onStop={handleStop}
            onClose={onClose}
          />
        </form>
      </div>
    </div>
  );
}
