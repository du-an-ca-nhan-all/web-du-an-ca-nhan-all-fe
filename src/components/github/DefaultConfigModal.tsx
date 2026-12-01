import { AlertCircle, X } from 'lucide-react';
import { DefaultConfigForm } from './default-config/DefaultConfigForm';
import type { DefaultConfigModalProps } from './default-config/types';
import { useDefaultConfig } from './default-config/useDefaultConfig';

export type { DefaultConfigTarget } from './default-config/types';

export function DefaultConfigModal({
  target,
  rootDomains,
  onClose,
  onConfigured,
  onAuthFailure,
}: DefaultConfigModalProps) {
  const {
    useCustomRootDomain,
    setUseCustomRootDomain,
    selectedRootDomainId,
    setSelectedRootDomainId,
    customRootDomain,
    setCustomRootDomain,
    submitting,
    error,
    result,
    previewCname,
    handleSubmit,
  } = useDefaultConfig({
    target,
    rootDomains,
    onClose,
    onConfigured,
    onAuthFailure,
  });

  if (!target) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 dark:bg-black/65 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="default-config-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div className="min-w-0">
            <h2
              id="default-config-title"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              Cấu hình Domain · {target.repoName}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
              Tự động tạo 404.html, CNAME và kích hoạt GitHub Pages cho {target.org}/{target.repoName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5">
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            Hệ thống sẽ tự động tạo/đảm bảo nhánh cấu hình kèm trang <span className="font-mono">404.html</span>,
            tạo file <span className="font-mono">CNAME</span>, bật GitHub Pages và cập nhật domain mới vào database.
          </p>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-900 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <DefaultConfigForm
            rootDomains={rootDomains}
            useCustomRootDomain={useCustomRootDomain}
            onToggleCustomRootDomain={() => setUseCustomRootDomain((prev) => !prev)}
            selectedRootDomainId={selectedRootDomainId}
            onSelectRootDomainId={setSelectedRootDomainId}
            customRootDomain={customRootDomain}
            onChangeCustomRootDomain={setCustomRootDomain}
            previewCname={previewCname}
            result={result}
            submitting={submitting}
            onSubmit={handleSubmit}
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  );
}
