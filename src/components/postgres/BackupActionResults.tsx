import { AlertCircle, CheckCircle2, ExternalLink, X } from 'lucide-react';
import type { PostgresBackupResult, PostgresRestoreResult } from '../../api';
import { formatDateTime, formatFileSize } from '../../utils/format';

interface BackupActionResultsProps {
  backupResult: PostgresBackupResult | null;
  restoreResult: PostgresRestoreResult | null;
  backupError: string | null;
  onDismissBackupResult: () => void;
  onDismissRestoreResult: () => void;
}

export function BackupActionResults({
  backupResult,
  restoreResult,
  backupError,
  onDismissBackupResult,
  onDismissRestoreResult,
}: BackupActionResultsProps) {
  return (
    <>
      {/* Latest Backup Trigger Result Banner */}
      {backupResult && (
        <section
          className={`rounded-xl border p-4 text-xs space-y-2.5 ${
            backupResult.success === false
              ? 'border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/25'
              : 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/25'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2 min-w-0">
              {backupResult.success === false ? (
                <AlertCircle className="mt-0.5 h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              <div className="min-w-0 space-y-1">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Kết quả sao lưu vừa chạy · {backupResult.message || (backupResult.success === false ? 'Thất bại' : 'Thành công')}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                  {backupResult.repository && (
                    <span>
                      Repo: <strong className="font-mono">{backupResult.repository}</strong>
                    </span>
                  )}
                  {backupResult.fileName && (
                    <span>
                      File: <strong className="font-mono">{backupResult.fileName}</strong>
                    </span>
                  )}
                  {backupResult.fileSizeBytes !== undefined && (
                    <span>
                      Dung lượng: <strong className="font-mono">{formatFileSize(backupResult.fileSizeBytes)}</strong>
                    </span>
                  )}
                  {backupResult.totalParts !== undefined && (
                    <span>
                      Chunks: <strong className="font-mono">{backupResult.totalParts}</strong>
                    </span>
                  )}
                  {backupResult.commitSha && (
                    <span>
                      Commit: <strong className="font-mono">{backupResult.commitSha.slice(0, 10)}</strong>
                    </span>
                  )}
                  {backupResult.completedAt && (
                    <span>
                      Hoàn tất: <strong className="font-mono">{formatDateTime(backupResult.completedAt)}</strong>
                    </span>
                  )}
                </div>
                {backupResult.sha256 && (
                  <p className="font-mono text-[11px] text-slate-600 dark:text-slate-400 break-all">
                    SHA-256: {backupResult.sha256}
                  </p>
                )}
                {backupResult.manifestPath && (
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-mono text-slate-600 dark:text-slate-400">
                      Manifest: {backupResult.manifestPath}
                    </span>
                    {backupResult.manifestDownloadUrl && (
                      <a
                        href={backupResult.manifestDownloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Mở manifest.json
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissBackupResult}
              aria-label="Đóng thông báo kết quả sao lưu"
              className="cursor-pointer rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Latest Restore Result Banner */}
      {restoreResult && (
        <section
          className={`rounded-xl border p-4 text-xs space-y-2 ${
            restoreResult.success === false
              ? 'border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/25'
              : 'border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/25'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2 min-w-0">
              {restoreResult.success === false ? (
                <AlertCircle className="mt-0.5 h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              )}
              <div className="min-w-0 space-y-1">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Kết quả phục hồi PostgreSQL · {restoreResult.message || (restoreResult.success === false ? 'Thất bại' : 'Thành công')}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                  {restoreResult.repository && (
                    <span>
                      Repo: <strong className="font-mono">{restoreResult.repository}</strong>
                    </span>
                  )}
                  {restoreResult.branch && (
                    <span>
                      Branch: <strong className="font-mono">{restoreResult.branch}</strong>
                    </span>
                  )}
                  {restoreResult.fileName && (
                    <span>
                      File: <strong className="font-mono">{restoreResult.fileName}</strong>
                    </span>
                  )}
                  {restoreResult.restoredSizeBytes !== undefined && (
                    <span>
                      Dung lượng phục hồi:{' '}
                      <strong className="font-mono">{formatFileSize(restoreResult.restoredSizeBytes)}</strong>
                    </span>
                  )}
                  {restoreResult.totalParts !== undefined && (
                    <span>
                      Chunks: <strong className="font-mono">{restoreResult.totalParts}</strong>
                    </span>
                  )}
                  {restoreResult.completedAt && (
                    <span>
                      Hoàn tất: <strong className="font-mono">{formatDateTime(restoreResult.completedAt)}</strong>
                    </span>
                  )}
                </div>
                {restoreResult.sha256 && (
                  <p className="font-mono text-[11px] text-slate-600 dark:text-slate-400 break-all">
                    SHA-256: {restoreResult.sha256}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissRestoreResult}
              aria-label="Đóng thông báo kết quả phục hồi"
              className="cursor-pointer rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}

      {backupError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-4 py-3 text-xs text-red-800 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{backupError}</span>
        </div>
      )}
    </>
  );
}
