import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, AlertTriangle, Loader2, RotateCcw, ShieldCheck, X } from 'lucide-react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type PostgresBackupManifest,
  type PostgresRestoreRequest,
  type PostgresRestoreResult,
} from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDateTime, formatFileSize } from '../utils/format';

interface PostgresRestoreModalProps {
  open: boolean;
  manifest: PostgresBackupManifest | null;
  defaultSource: {
    repository: string;
    branch: string;
    folderPath: string;
  };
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
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [repository, setRepository] = useState('');
  const [branch, setBranch] = useState('');
  const [folderPath, setFolderPath] = useState('');
  const [verifyChecksum, setVerifyChecksum] = useState(true);
  const [confirmText, setConfirmText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setRepository(defaultSource.repository);
    setBranch(defaultSource.branch);
    setFolderPath(defaultSource.folderPath);
    setVerifyChecksum(true);
    setConfirmText('');
    setError(null);
  }, [open, defaultSource.repository, defaultSource.branch, defaultSource.folderPath]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const isConfirmed = confirmText.trim().toUpperCase() === 'RESTORE';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isConfirmed || submitting) return;

    setSubmitting(true);
    setError(null);

    const payload: PostgresRestoreRequest = {
      verifyChecksum,
    };
    if (repository.trim()) payload.repository = repository.trim();
    if (branch.trim()) payload.branch = branch.trim();
    if (folderPath.trim()) payload.folderPath = folderPath.trim();

    try {
      const result = await executeApi(v1.restoreFromBackup(payload), serverConfig.useProxy);
      notify({
        tone: result.success === false ? 'error' : 'success',
        title:
          result.success === false
            ? 'Phục hồi PostgreSQL thất bại'
            : 'Đã phục hồi PostgreSQL thành công',
        description:
          result.message ||
          `${result.fileName || 'pg_backup_last.sql.gz'} · ${formatFileSize(result.restoredSizeBytes)}`,
      });
      onRestored(result);
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
        onAuthFailure(err.message);
        return;
      }
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể phục hồi cơ sở dữ liệu PostgreSQL từ bản backup.'
      );
    } finally {
      setSubmitting(false);
    }
  };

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

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {/* Caution Warning */}
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/30 p-3.5 text-xs text-red-900 dark:text-red-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
              <div className="space-y-1">
                <p className="font-semibold">Thao tác nhạy cảm — có thể ghi đè dữ liệu hiện tại</p>
                <p className="text-[11px] text-red-800/90 dark:text-red-300/90">
                  Hệ thống sẽ tải bản backup mới nhất từ GitHub và phục hồi trực tiếp vào PostgreSQL. Hãy chắc chắn bạn đã kiểm tra thông tin manifest trước khi tiếp tục.
                </p>
              </div>
            </div>

            {manifest && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#090D16] p-3.5 text-xs space-y-1">
                <p className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {manifest.fileName || 'pg_backup_last.sql.gz'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Tạo lúc: <span className="font-mono">{formatDateTime(manifest.createdAt)}</span> ·{' '}
                  Dung lượng:{' '}
                  <span className="font-mono">{formatFileSize(manifest.totalSizeBytes)}</span> ·{' '}
                  <span className="font-mono">{manifest.totalParts ?? 0}</span> part
                </p>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-900 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Optional GitHub Source Overrides */}
            <div className="space-y-3">
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Nguồn backup trên GitHub (để trống để dùng cấu hình mặc định của server)
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Repository (org/repo)
                  </span>
                  <input
                    type="text"
                    disabled={submitting}
                    value={repository}
                    onChange={(e) => setRepository(e.target.value)}
                    placeholder="Mặc định theo cấu hình backend"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none disabled:opacity-60"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Branch
                  </span>
                  <input
                    type="text"
                    disabled={submitting}
                    value={branch}
                    onChange={(e) => setBranch(e.target.value)}
                    placeholder="Mặc định"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none disabled:opacity-60"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Thư mục (folderPath)
                  </span>
                  <input
                    type="text"
                    disabled={submitting}
                    value={folderPath}
                    onChange={(e) => setFolderPath(e.target.value)}
                    placeholder="Mặc định"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none disabled:opacity-60"
                  />
                </label>
              </div>

              <label className="flex items-start gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-3.5 py-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={verifyChecksum}
                  disabled={submitting}
                  onChange={(e) => setVerifyChecksum(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-700 accent-blue-600"
                />
                <div className="text-xs">
                  <span className="inline-flex items-center gap-1 font-medium text-slate-800 dark:text-slate-200">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    Kiểm tra toàn vẹn SHA-256 (verifyChecksum)
                  </span>
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Khuyến nghị bật để xác minh từng part chunk và tệp sau khi ghép khớp checksum trong manifest.
                  </p>
                </div>
              </label>
            </div>

            {/* Type RESTORE guard */}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Nhập <code className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-red-600 dark:text-red-400">RESTORE</code> để xác nhận <span className="text-red-500">*</span>
              </span>
              <input
                type="text"
                required
                disabled={submitting}
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="RESTORE"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30 disabled:opacity-60"
              />
            </label>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-3.5 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting || !isConfirmed}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-700 px-4 py-2 text-xs font-medium text-white disabled:opacity-50 transition-colors"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <RotateCcw className="h-3.5 w-3.5" />
              )}
              {submitting ? 'Đang phục hồi...' : 'Thực thi Phục hồi'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
