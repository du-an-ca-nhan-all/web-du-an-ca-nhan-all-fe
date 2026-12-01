import { ChevronDown, RotateCcw } from 'lucide-react';
import { DEFAULT_SOURCE_REPO } from './types';

interface ForkAdvancedOptionsProps {
  showAdvanced: boolean;
  onToggleAdvanced: () => void;
  sourceRepo: string;
  onChangeSourceRepo: (value: string) => void;
  defaultBranchOnly: boolean;
  onChangeDefaultBranchOnly: (value: boolean) => void;
  isModified: boolean;
  onResetDefaults: () => void;
  submitting: boolean;
}

export function ForkAdvancedOptions({
  showAdvanced,
  onToggleAdvanced,
  sourceRepo,
  onChangeSourceRepo,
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
            ({sourceRepo.replace(/^https?:\/\/github\.com\//i, '')}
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
              {isModified && (
                <button
                  type="button"
                  onClick={onResetDefaults}
                  className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  Mặc định
                </button>
              )}
            </div>
            <input
              id="fork-source-repo"
              type="text"
              disabled={submitting}
              value={sourceRepo}
              onChange={(e) => onChangeSourceRepo(e.target.value)}
              placeholder={DEFAULT_SOURCE_REPO}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
            />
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
