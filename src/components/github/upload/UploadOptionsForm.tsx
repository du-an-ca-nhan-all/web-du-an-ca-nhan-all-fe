import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import type { UploadRepoOption } from './types';

interface UploadOptionsFormProps {
  showOptions: boolean;
  onToggleOptions: () => void;
  repoOptions: UploadRepoOption[];
  useCustomRepo: boolean;
  onToggleCustomRepo: () => void;
  selectedRepo: string;
  onSelectRepo: (value: string) => void;
  customRepo: string;
  onChangeCustomRepo: (value: string) => void;
  folderPath: string;
  onChangeFolderPath: (value: string) => void;
  commitMessage: string;
  onChangeCommitMessage: (value: string) => void;
  randomFileName: boolean;
  onChangeRandomFileName: (checked: boolean) => void;
  activeRepoSummary: string;
  activePathSummary: string;
}

export function UploadOptionsForm({
  showOptions,
  onToggleOptions,
  repoOptions,
  useCustomRepo,
  onToggleCustomRepo,
  selectedRepo,
  onSelectRepo,
  customRepo,
  onChangeCustomRepo,
  folderPath,
  onChangeFolderPath,
  commitMessage,
  onChangeCommitMessage,
  randomFileName,
  onChangeRandomFileName,
  activeRepoSummary,
  activePathSummary,
}: UploadOptionsFormProps) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 overflow-hidden">
      <button
        type="button"
        onClick={onToggleOptions}
        className="cursor-pointer w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/50 transition-colors"
      >
        <span className="flex items-center gap-2 min-w-0">
          <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400 shrink-0" />
          <span>Tùy chọn lưu trữ</span>
          <span className="truncate font-mono text-[11px] font-normal text-slate-500 dark:text-slate-400">
            ({activeRepoSummary} · {activePathSummary}
            {randomFileName ? ' · đổi tên ngẫu nhiên' : ''})
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 text-slate-400 shrink-0 transition-transform duration-150 ${
            showOptions ? 'rotate-180' : ''
          }`}
        />
      </button>

      {showOptions && (
        <div className="border-t border-slate-200 dark:border-slate-800 px-3.5 py-3.5 space-y-3.5 bg-white dark:bg-[#0F172A]/60">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="upload-repo"
                className="text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Repository đích
              </label>
              {repoOptions.length > 0 && (
                <button
                  type="button"
                  onClick={onToggleCustomRepo}
                  className="cursor-pointer text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                >
                  {useCustomRepo ? 'Chọn từ danh sách' : 'Nhập tay'}
                </button>
              )}
            </div>

            {useCustomRepo || repoOptions.length === 0 ? (
              <input
                id="upload-repo"
                type="text"
                value={customRepo}
                onChange={(e) => onChangeCustomRepo(e.target.value)}
                placeholder="Để trống = hệ thống tự chọn ngẫu nhiên"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
              />
            ) : (
              <select
                id="upload-repo"
                value={selectedRepo}
                onChange={(e) => onSelectRepo(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
              >
                <option value="">Tự động chọn ngẫu nhiên (mặc định)</option>
                {repoOptions.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.slug}
                    {item.domain ? ` — ${item.domain}` : ' (chưa có domain)'}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="upload-path"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Thư mục lưu
              </label>
              <input
                id="upload-path"
                type="text"
                value={folderPath}
                onChange={(e) => onChangeFolderPath(e.target.value)}
                placeholder="assets/images"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="upload-commit"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Ghi chú commit
              </label>
              <input
                id="upload-commit"
                type="text"
                value={commitMessage}
                onChange={(e) => onChangeCommitMessage(e.target.value)}
                placeholder="Upload file via Admin"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={randomFileName}
              onChange={(e) => onChangeRandomFileName(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-slate-300 dark:border-slate-700 accent-blue-600"
            />
            <span className="text-xs text-slate-700 dark:text-slate-300">
              Tự động đổi tên tệp ngẫu nhiên để tránh trùng lặp
            </span>
          </label>
        </div>
      )}
    </div>
  );
}
