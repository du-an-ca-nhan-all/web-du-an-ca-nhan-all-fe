import { ChevronDown, RotateCcw } from 'lucide-react';
import { formatSourceRepoLabel } from './forkHelpers';
import { RANDOM_SOURCE_REPO, SOURCE_REPO_PRESETS } from './types';

interface ForkAdvancedOptionsProps {
  showAdvanced: boolean;
  onToggleAdvanced: () => void;
  useCustomSourceRepo: boolean;
  onToggleCustomSourceRepo: () => void;
  sourceRepo: string;
  onChangeSourceRepo: (value: string) => void;
  customSourceRepo: string;
  onChangeCustomSourceRepo: (value: string) => void;
  activeSourceRepo: string;
  defaultBranchOnly: boolean;
  onChangeDefaultBranchOnly: (value: boolean) => void;
  isModified: boolean;
  onResetDefaults: () => void;
  submitting: boolean;
}

export function ForkAdvancedOptions({
  showAdvanced,
  onToggleAdvanced,
  useCustomSourceRepo,
  onToggleCustomSourceRepo,
  sourceRepo,
  onChangeSourceRepo,
  customSourceRepo,
  onChangeCustomSourceRepo,
  activeSourceRepo,
  defaultBranchOnly,
  onChangeDefaultBranchOnly,
  isModified,
  onResetDefaults,
  submitting,
}: ForkAdvancedOptionsProps) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 overflow-hidden">
      <button
        type="button"
        onClick={onToggleAdvanced}
        className="cursor-pointer w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 transition-colors"
      >
        <span className="flex items-center gap-2 min-w-0">
          <span>Tùy chọn nguồn Fork</span>
          <span className="truncate font-mono text-[11px] font-normal text-slate-500 dark:text-slate-400">
            ({formatSourceRepoLabel(activeSourceRepo)}
            {defaultBranchOnly ? ' · nhánh mặc định' : ' · tất cả nhánh'})
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-150 ${
            showAdvanced ? 'rotate-180' : ''
          }`}
        />
      </button>

      {showAdvanced && (
        <div className="border-t border-slate-200 dark:border-slate-800 px-3.5 py-3.5 space-y-3 bg-white dark:bg-[#0F172A]/60">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="fork-source-repo"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Repository nguồn
              </label>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onToggleCustomSourceRepo}
                  className="cursor-pointer text-[11px] font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 disabled:opacity-50 transition-colors"
                >
                  {useCustomSourceRepo ? 'Chọn từ danh sách' : 'Nhập tay'}
                </button>
                {isModified && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={onResetDefaults}
                    className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 disabled:opacity-50 transition-colors"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Mặc định
                  </button>
                )}
              </div>
            </div>

            {useCustomSourceRepo ? (
              <input
                id="fork-source-repo"
                type="text"
                disabled={submitting}
                value={customSourceRepo}
                onChange={(e) => onChangeCustomSourceRepo(e.target.value)}
                placeholder={SOURCE_REPO_PRESETS[0]}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
              />
            ) : (
              <select
                id="fork-source-repo"
                disabled={submitting}
                value={sourceRepo}
                onChange={(e) => onChangeSourceRepo(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
              >
                <option value={RANDOM_SOURCE_REPO}>Ngẫu nhiên (tự chọn từ danh sách)</option>
                {SOURCE_REPO_PRESETS.map((repoUrl) => (
                  <option key={repoUrl} value={repoUrl}>
                    {formatSourceRepoLabel(repoUrl)} — {repoUrl}
                  </option>
                ))}
              </select>
            )}

            {!useCustomSourceRepo && sourceRepo === RANDOM_SOURCE_REPO && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Mỗi repository được tạo sẽ tự động chọn ngẫu nhiên 1 nguồn trong {SOURCE_REPO_PRESETS.length} repository có sẵn.
              </p>
            )}
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              disabled={submitting}
              checked={defaultBranchOnly}
              onChange={(e) => onChangeDefaultBranchOnly(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 dark:border-slate-700 accent-blue-600"
            />
            <span className="text-xs text-slate-700 dark:text-slate-300">
              Chỉ fork nhánh mặc định (nhanh hơn)
            </span>
          </label>
        </div>
      )}
    </div>
  );
}
