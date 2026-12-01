import type { FormEvent } from 'react';
import { Loader2, Play, RefreshCw, RotateCcw, SlidersHorizontal } from 'lucide-react';

interface BackupSourceFilterProps {
  showSourceFilter: boolean;
  hasCustomSource: boolean;
  repository: string;
  branch: string;
  folderPath: string;
  loadingManifest: boolean;
  backingUp: boolean;
  onToggleSourceFilter: () => void;
  onRepositoryChange: (value: string) => void;
  onBranchChange: (value: string) => void;
  onFolderPathChange: (value: string) => void;
  onReloadManifest: () => void;
  onOpenRestoreModal: () => void;
  onTriggerBackup: () => void;
  onApplySourceFilter: (event: FormEvent) => void;
  onResetSourceFilter: () => void;
}

export function BackupSourceFilter({
  showSourceFilter,
  hasCustomSource,
  repository,
  branch,
  folderPath,
  loadingManifest,
  backingUp,
  onToggleSourceFilter,
  onRepositoryChange,
  onBranchChange,
  onFolderPathChange,
  onReloadManifest,
  onOpenRestoreModal,
  onTriggerBackup,
  onApplySourceFilter,
  onResetSourceFilter,
}: BackupSourceFilterProps) {
  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4">
        <div className="min-w-0">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Điều khiển sao lưu &amp; phục hồi
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Gộp các schema PostgreSQL thành <span className="font-mono">pg_backup_last.sql.gz</span>, chia nhỏ chunk kèm <span className="font-mono">manifest.json</span> và upload nguyên tử (1 commit) lên GitHub.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleSourceFilter}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
              showSourceFilter || hasCustomSource
                ? 'border-blue-300 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/35 text-blue-700 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Nguồn GitHub{hasCustomSource ? ' (Tuỳ chỉnh)' : ''}
          </button>

          <button
            type="button"
            onClick={onReloadManifest}
            disabled={loadingManifest || backingUp}
            title="Tải lại manifest"
            aria-label="Tải lại manifest"
            className="cursor-pointer inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loadingManifest ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onOpenRestoreModal}
            disabled={backingUp}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/30 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/55 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Phục hồi DB
          </button>

          <button
            type="button"
            onClick={onTriggerBackup}
            disabled={backingUp}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-2 text-xs font-medium text-white shadow-xs disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {backingUp ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            {backingUp ? 'Đang sao lưu...' : 'Sao lưu ngay'}
          </button>
        </div>
      </div>

      {/* Optional Source Override Filter */}
      {showSourceFilter && (
        <form
          onSubmit={onApplySourceFilter}
          className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-5 py-3.5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                Repository (tùy chọn)
              </span>
              <input
                type="text"
                value={repository}
                onChange={(e) => onRepositoryChange(e.target.value)}
                placeholder="org/repo (mặc định)"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                Branch (tùy chọn)
              </span>
              <input
                type="text"
                value={branch}
                onChange={(e) => onBranchChange(e.target.value)}
                placeholder="main (mặc định)"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                Folder Path (tùy chọn)
              </span>
              <input
                type="text"
                value={folderPath}
                onChange={(e) => onFolderPathChange(e.target.value)}
                placeholder="backups/postgres (mặc định)"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </label>
          </div>
          <div className="mt-3 flex items-center justify-end gap-2">
            {hasCustomSource && (
              <button
                type="button"
                onClick={onResetSourceFilter}
                className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Đặt về mặc định
              </button>
            )}
            <button
              type="submit"
              disabled={loadingManifest}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white px-3 py-1.5 text-xs font-medium text-white dark:text-slate-900 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`h-3 w-3 ${loadingManifest ? 'animate-spin' : ''}`} />
              Tải manifest theo nguồn này
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
