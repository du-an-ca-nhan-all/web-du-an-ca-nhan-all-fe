import { AlertCircle, GitFork, X } from 'lucide-react';
import { ForkAdvancedOptions } from './fork-repo/ForkAdvancedOptions';
import { ForkModalFooter } from './fork-repo/ForkModalFooter';
import { ForkRepoFormFields } from './fork-repo/ForkRepoFormFields';
import { ForkResultPanels } from './fork-repo/ForkResultPanels';
import type { ForkRepoModalProps } from './fork-repo/types';
import { useForkRepo } from './fork-repo/useForkRepo';

export type { LastCreatedRepoInfo } from './fork-repo/types';

export function ForkRepoModal({
  open,
  organizations,
  defaultOrg,
  orgsError,
  onClose,
  onCreated,
  onOpenDefaultConfig,
  onAuthFailure,
}: ForkRepoModalProps) {
  const {
    useCustomOrg,
    setUseCustomOrg,
    selectedOrg,
    setSelectedOrg,
    customOrg,
    setCustomOrg,
    repoName,
    setRepoName,
    domain,
    setDomain,
    useCustomSourceRepo,
    handleToggleCustomSourceRepo,
    sourceRepo,
    setSourceRepo,
    customSourceRepo,
    setCustomSourceRepo,
    activeSourceRepo,
    defaultBranchOnly,
    setDefaultBranchOnly,
    forkCountInput,
    setForkCountInput,
    showAdvanced,
    setShowAdvanced,
    submitting,
    stoppingForkBatch,
    submitError,
    singleResult,
    forkBatchState,
    activeOrg,
    parsedForkCount,
    isForkOptionsModified,
    handleResetForkDefaults,
    handleStopBatchFork,
    handleSubmit,
  } = useForkRepo({
    open,
    organizations,
    defaultOrg,
    onClose,
    onCreated,
    onAuthFailure,
  });

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4"
      onClick={() => {
        if (!submitting) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="fork-repo-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0">
              <GitFork className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="fork-repo-modal-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
              >
                Tạo Repository từ Fork
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Tạo 1 hoặc nhiều repository mới vào Organization đã chọn
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Đóng hộp thoại"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-40 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {orgsError && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/75 dark:bg-amber-950/30 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{orgsError} Bạn có thể nhập thủ công tên Organization bên dưới.</span>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-900 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            <ForkRepoFormFields
              organizations={organizations}
              useCustomOrg={useCustomOrg}
              onToggleCustomOrg={() => setUseCustomOrg((prev) => !prev)}
              selectedOrg={selectedOrg}
              onSelectOrg={setSelectedOrg}
              customOrg={customOrg}
              onChangeCustomOrg={setCustomOrg}
              forkCountInput={forkCountInput}
              parsedForkCount={parsedForkCount}
              onChangeForkCount={setForkCountInput}
              onNormalizeForkCount={() => setForkCountInput(String(parsedForkCount))}
              repoName={repoName}
              onChangeRepoName={setRepoName}
              domain={domain}
              onChangeDomain={setDomain}
              submitting={submitting}
            />

            <ForkAdvancedOptions
              showAdvanced={showAdvanced}
              onToggleAdvanced={() => setShowAdvanced((prev) => !prev)}
              useCustomSourceRepo={useCustomSourceRepo}
              onToggleCustomSourceRepo={handleToggleCustomSourceRepo}
              sourceRepo={sourceRepo}
              onChangeSourceRepo={setSourceRepo}
              customSourceRepo={customSourceRepo}
              onChangeCustomSourceRepo={setCustomSourceRepo}
              activeSourceRepo={activeSourceRepo}
              defaultBranchOnly={defaultBranchOnly}
              onChangeDefaultBranchOnly={setDefaultBranchOnly}
              isModified={isForkOptionsModified}
              onResetDefaults={handleResetForkDefaults}
              submitting={submitting}
            />

            <ForkResultPanels
              activeOrg={activeOrg}
              submitting={submitting}
              stoppingForkBatch={stoppingForkBatch}
              singleResult={singleResult}
              forkBatchState={forkBatchState}
              onClose={onClose}
              onOpenDefaultConfig={onOpenDefaultConfig}
            />
          </div>

          <ForkModalFooter
            submitting={submitting}
            stoppingForkBatch={stoppingForkBatch}
            activeOrg={activeOrg}
            parsedForkCount={parsedForkCount}
            forkBatchState={forkBatchState}
            onStopBatchFork={handleStopBatchFork}
            onClose={onClose}
          />
        </form>
      </div>
    </div>
  );
}
