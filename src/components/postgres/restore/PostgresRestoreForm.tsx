import type { FormEvent } from 'react';
import { AlertCircle, AlertTriangle, Loader2, RotateCcw, ShieldCheck } from 'lucide-react';
import type { PostgresBackupManifest } from '../../../api';
import { formatDateTime, formatFileSize } from '../../../utils/format';

interface PostgresRestoreFormProps {
  manifest: PostgresBackupManifest | null;
  repository: string;
  branch: string;
  folderPath: string;
  verifyChecksum: boolean;
  confirmText: string;
  submitting: boolean;
  error: string | null;
  isConfirmed: boolean;
  onRepositoryChange: (value: string) => void;
  onBranchChange: (value: string) => void;
  onFolderPathChange: (value: string) => void;
  onVerifyChecksumChange: (checked: boolean) => void;
  onConfirmTextChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

export function PostgresRestoreForm({
  manifest,
  repository,
  branch,
  folderPath,
  verifyChecksum,
  confirmText,
  submitting,
  error,
  isConfirmed,
  onRepositoryChange,
  onBranchChange,
  onFolderPathChange,
  onVerifyChecksumChange,
  onConfirmTextChange,
  onClose,
  onSubmit,
}: PostgresRestoreFormProps) {
  return (
    <form onSubmit={onSubmit} className="flex flex-col flex-1 min-h-0">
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
                onChange={(e) => onRepositoryChange(e.target.value)}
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
                onChange={(e) => onBranchChange(e.target.value)}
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
                onChange={(e) => onFolderPathChange(e.target.value)}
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
              onChange={(e) => onVerifyChecksumChange(e.target.checked)}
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
            onChange={(e) => onConfirmTextChange(e.target.value)}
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
  );
}
