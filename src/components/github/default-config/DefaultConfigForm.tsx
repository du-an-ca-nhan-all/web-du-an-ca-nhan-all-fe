import type { FormEvent } from 'react';
import { Loader2, Settings2 } from 'lucide-react';
import type { GitHubRepoDefaultConfigResponse, RootDomainEntity } from '../../../api';
import { DefaultConfigResultCard } from './DefaultConfigResultCard';

interface DefaultConfigFormProps {
  rootDomains: RootDomainEntity[];
  useCustomRootDomain: boolean;
  onToggleCustomRootDomain: () => void;
  selectedRootDomainId: string;
  onSelectRootDomainId: (value: string) => void;
  customRootDomain: string;
  onChangeCustomRootDomain: (value: string) => void;
  previewCname: string | null;
  result: GitHubRepoDefaultConfigResponse | null;
  submitting: boolean;
  onSubmit: (event: FormEvent) => void;
  onClose: () => void;
}

export function DefaultConfigForm({
  rootDomains,
  useCustomRootDomain,
  onToggleCustomRootDomain,
  selectedRootDomainId,
  onSelectRootDomainId,
  customRootDomain,
  onChangeCustomRootDomain,
  previewCname,
  result,
  submitting,
  onSubmit,
  onClose,
}: DefaultConfigFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="default-config-root-domain"
            className="text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Chọn Root Domain <span className="text-red-600">*</span>
          </label>
          {rootDomains.length > 0 && (
            <button
              type="button"
              onClick={onToggleCustomRootDomain}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
            >
              {useCustomRootDomain ? 'Chọn từ danh sách' : 'Nhập tay'}
            </button>
          )}
        </div>

        {useCustomRootDomain || rootDomains.length === 0 ? (
          <input
            id="default-config-root-domain"
            type="text"
            required
            value={customRootDomain}
            onChange={(e) => onChangeCustomRootDomain(e.target.value)}
            placeholder="Ví dụ: quickgg.top"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
          />
        ) : (
          <select
            id="default-config-root-domain"
            value={selectedRootDomainId}
            onChange={(e) => onSelectRootDomainId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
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

      {previewCname && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] px-3.5 py-2.5 text-xs space-y-1">
          <p className="text-slate-500 dark:text-slate-400">Xem trước cấu hình CNAME &amp; Domain:</p>
          <p className="font-mono text-slate-900 dark:text-slate-100 break-all">
            CNAME: <span className="font-semibold">{previewCname}</span>
          </p>
          <p className="font-mono text-blue-600 dark:text-blue-400 break-all">
            URL: https://{previewCname}
          </p>
        </div>
      )}

      {result && <DefaultConfigResultCard result={result} />}

      <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          {result ? 'Đóng' : 'Hủy'}
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2 text-xs font-medium text-white disabled:opacity-60 transition-colors"
        >
          {submitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Settings2 className="h-3.5 w-3.5" />
          )}
          {submitting ? 'Đang cấu hình...' : result ? 'Chạy lại Default Config' : 'Áp dụng Default Config'}
        </button>
      </div>
    </form>
  );
}
