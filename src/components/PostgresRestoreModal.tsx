import { RotateCcw, X } from 'lucide-react';
import type { PostgresBackupManifest, PostgresRestoreResult } from '../api';
import { PostgresRestoreForm } from './postgres/restore/PostgresRestoreForm';
import {
  usePostgresRestore,
  type PostgresRestoreDefaultSource,
} from './postgres/restore/usePostgresRestore';

interface PostgresRestoreModalProps {
  open: boolean;
  manifest: PostgresBackupManifest | null;
  defaultSource: PostgresRestoreDefaultSource;
  onClose: () => void;
  onRestored: (result: PostgresRestoreResult) => void;
  onAuthFailure: (message: string) => void;
}

export function PostgresRestoreModal({
  open,
  manifest,
  defaultSource,
  onClose,
  onRestored,
  onAuthFailure,
}: PostgresRestoreModalProps) {
  const {
    repository,
    setRepository,
    branch,
    setBranch,
    folderPath,
    setFolderPath,
    verifyChecksum,
    setVerifyChecksum,
    confirmText,
    setConfirmText,
    submitting,
    error,
    isConfirmed,
    handleSubmit,
  } = usePostgresRestore({
    open,
    defaultSource,
    onClose,
    onRestored,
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
        aria-labelledby="postgres-restore-modal-title"
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 shrink-0">
              <RotateCcw className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3
                id="postgres-restore-modal-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                Phục hồi PostgreSQL từ GitHub
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Tải các chunk backup, kiểm tra SHA-256, ghép lại và phục hồi vào cơ sở dữ liệu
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

        <PostgresRestoreForm
          manifest={manifest}
          repository={repository}
          branch={branch}
          folderPath={folderPath}
          verifyChecksum={verifyChecksum}
          confirmText={confirmText}
          submitting={submitting}
          error={error}
          isConfirmed={isConfirmed}
          onRepositoryChange={setRepository}
          onBranchChange={setBranch}
          onFolderPathChange={setFolderPath}
          onVerifyChecksumChange={setVerifyChecksum}
          onConfirmTextChange={setConfirmText}
          onClose={onClose}
          onSubmit={handleSubmit}
        />
      </div>
    </div>
  );
}
