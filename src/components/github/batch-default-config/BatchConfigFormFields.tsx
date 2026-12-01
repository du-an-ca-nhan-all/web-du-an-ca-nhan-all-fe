import type { RootDomainEntity } from '../../../api';
import type { BatchProgressStats } from './types';

interface BatchConfigFormFieldsProps {
  rootDomains: RootDomainEntity[];
  useCustomRootDomain: boolean;
  onToggleCustomRootDomain: () => void;
  selectedRootDomainId: string;
  onSelectRootDomainId: (value: string) => void;
  customRootDomain: string;
  onChangeCustomRootDomain: (value: string) => void;
  delayMs: number;
  onChangeDelayMs: (value: number) => void;
  previewRootDomain: string;
  running: boolean;
  stopping: boolean;
  hasFinishedRun: boolean;
  stats: BatchProgressStats;
}

export function BatchConfigFormFields({
  rootDomains,
  useCustomRootDomain,
  onToggleCustomRootDomain,
  selectedRootDomainId,
  onSelectRootDomainId,
  customRootDomain,
  onChangeCustomRootDomain,
  delayMs,
  onChangeDelayMs,
  previewRootDomain,
  running,
  stopping,
  hasFinishedRun,
  stats,
}: BatchConfigFormFieldsProps) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
        <div className="sm:col-span-8 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="batch-root-domain"
              className="text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Root Domain áp dụng <span className="text-red-600">*</span>
            </label>
            {rootDomains.length > 0 && (
              <button
                type="button"
                disabled={running}
                onClick={onToggleCustomRootDomain}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 disabled:opacity-50 transition-colors"
              >
                {useCustomRootDomain ? 'Chọn từ danh sách' : 'Nhập tay'}
              </button>
            )}
          </div>

          {useCustomRootDomain || rootDomains.length === 0 ? (
            <input
              id="batch-root-domain"
              type="text"
              disabled={running}
              value={customRootDomain}
              onChange={(e) => onChangeCustomRootDomain(e.target.value)}
              placeholder="Ví dụ: quickgg.top"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 disabled:opacity-60 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
            />
          ) : (
            <select
              id="batch-root-domain"
              disabled={running}
              value={selectedRootDomainId}
              onChange={(e) => onSelectRootDomainId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 disabled:opacity-60 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
            >
              {rootDomains.map((item) => (
                <option key={item.id ?? item.domain} value={String(item.id ?? '')}>
                  #{item.id} · {item.domain}
                  {item.description ? ` (${item.description})` : ''}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="sm:col-span-4 space-y-1.5">
          <label
            htmlFor="batch-delay"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Khoảng nghỉ giữa mỗi repo
          </label>
          <select
            id="batch-delay"
            disabled={running}
            value={String(delayMs)}
            onChange={(e) => onChangeDelayMs(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 disabled:opacity-60 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
          >
            <option value="0">0 ms (nhanh nhất)</option>
            <option value="300">300 ms (khuyên dùng)</option>
            <option value="1000">1000 ms (an toàn rate-limit)</option>
          </select>
        </div>
      </div>

      {previewRootDomain && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] px-3.5 py-2 text-xs text-slate-600 dark:text-slate-400">
          Cấu trúc domain sẽ gắn:{' '}
          <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
            https://{'{repoName}'}.{previewRootDomain}
          </span>
        </div>
      )}

      {(running || hasFinishedRun || stats.doneCount > 0) && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {running
                ? stopping
                  ? 'Đang dừng sau repository hiện tại...'
                  : `Đang cấu hình (${stats.doneCount}/${stats.totalToProcess})...`
                : 'Tiến trình thực thi'}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
              Thành công:{' '}
              <strong className="text-emerald-700 dark:text-emerald-400">
                {stats.successCount}
              </strong>{' '}
              · Lỗi: <strong className="text-red-700 dark:text-red-400">{stats.errorCount}</strong>
              {stats.skippedCount > 0 ? ` · Bỏ qua: ${stats.skippedCount}` : ''} ·{' '}
              {stats.progressPercent}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-200"
              style={{ width: `${stats.progressPercent}%` }}
            />
          </div>
        </div>
      )}
    </>
  );
}
