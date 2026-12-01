import { AlertCircle, X } from 'lucide-react';
import { BatchConfigFormFields } from './batch-default-config/BatchConfigFormFields';
import { BatchModalFooter } from './batch-default-config/BatchModalFooter';
import { BatchTargetList } from './batch-default-config/BatchTargetList';
import type { BatchDefaultConfigModalProps } from './batch-default-config/types';
import { useBatchDefaultConfig } from './batch-default-config/useBatchDefaultConfig';

export function BatchDefaultConfigModal({
  open,
  candidates,
  fallbackOrg,
  scopeLabel,
  rootDomains,
  onClose,
  onProgressOrDone,
  onAuthFailure,
}: BatchDefaultConfigModalProps) {
  const {
    targets,
    selectedKeys,
    results,
    useCustomRootDomain,
    setUseCustomRootDomain,
    selectedRootDomainId,
    setSelectedRootDomainId,
    customRootDomain,
    setCustomRootDomain,
    delayMs,
    setDelayMs,
    running,
    stopping,
    hasFinishedRun,
    validationError,
    previewRootDomain,
    selectedTargets,
    failedTargets,
    allSelected,
    stats,
    toggleAll,
    toggleOne,
    runBatch,
    handleStop,
  } = useBatchDefaultConfig({
    open,
    candidates,
    fallbackOrg,
    rootDomains,
    onClose,
    onProgressOrDone,
    onAuthFailure,
  });

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 dark:bg-black/65 p-4"
      onClick={() => {
        if (!running) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="batch-default-config-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4 shrink-0">
          <div className="min-w-0">
            <h2
              id="batch-default-config-title"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              Cấu hình Domain hàng loạt ({targets.length} repo)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
              Phạm vi: {scopeLabel} · Tự động tạo 404.html, CNAME và bật GitHub Pages
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={running}
            aria-label="Đóng hộp thoại"
            className="rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {validationError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-900 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          <BatchConfigFormFields
            rootDomains={rootDomains}
            useCustomRootDomain={useCustomRootDomain}
            onToggleCustomRootDomain={() => setUseCustomRootDomain((prev) => !prev)}
            selectedRootDomainId={selectedRootDomainId}
            onSelectRootDomainId={setSelectedRootDomainId}
            customRootDomain={customRootDomain}
            onChangeCustomRootDomain={setCustomRootDomain}
            delayMs={delayMs}
            onChangeDelayMs={setDelayMs}
            previewRootDomain={previewRootDomain}
            running={running}
            stopping={stopping}
            hasFinishedRun={hasFinishedRun}
            stats={stats}
          />

          <BatchTargetList
            targets={targets}
            selectedKeys={selectedKeys}
            selectedCount={selectedTargets.length}
            allSelected={allSelected}
            results={results}
            runningTargetKey={stats.runningTargetKey}
            running={running}
            onToggleAll={toggleAll}
            onToggleOne={toggleOne}
          />
        </div>

        <BatchModalFooter
          running={running}
          stopping={stopping}
          hasFinishedRun={hasFinishedRun}
          selectedCount={selectedTargets.length}
          failedCount={failedTargets.length}
          onStop={handleStop}
          onClose={onClose}
          onRetryFailed={() => void runBatch(failedTargets)}
          onRunSelected={() => void runBatch(selectedTargets)}
        />
      </div>
    </div>
  );
}
