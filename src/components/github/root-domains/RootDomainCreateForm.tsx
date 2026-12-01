import type { FormEvent } from 'react';
import { AlertCircle, Loader2, Plus } from 'lucide-react';

interface RootDomainCreateFormProps {
  domainInput: string;
  descriptionInput: string;
  creating: boolean;
  createError: string | null;
  onDomainInputChange: (value: string) => void;
  onDescriptionInputChange: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
}

export function RootDomainCreateForm({
  domainInput,
  descriptionInput,
  creating,
  createError,
  onDomainInputChange,
  onDescriptionInputChange,
  onSubmit,
}: RootDomainCreateFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/35 px-5 py-3.5"
    >
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="sm:w-64 shrink-0">
          <label htmlFor="root-domain-input" className="sr-only">
            Tên miền gốc
          </label>
          <input
            id="root-domain-input"
            type="text"
            required
            disabled={creating}
            value={domainInput}
            onChange={(e) => onDomainInputChange(e.target.value)}
            placeholder="Nhập domain (vd: quickgg.top)"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
          />
        </div>

        <div className="flex-1 min-w-0">
          <label htmlFor="root-domain-desc" className="sr-only">
            Mô tả tùy chọn
          </label>
          <input
            id="root-domain-desc"
            type="text"
            disabled={creating}
            value={descriptionInput}
            onChange={(e) => onDescriptionInputChange(e.target.value)}
            placeholder="Mô tả ngắn (không bắt buộc)"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
          />
        </div>

        <button
          type="submit"
          disabled={creating}
          className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2 text-xs font-medium text-white shadow-xs disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          {creating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5" />
          )}
          {creating ? 'Đang thêm...' : 'Thêm Domain'}
        </button>
      </div>

      {createError && (
        <div
          role="alert"
          className="mt-2.5 flex items-center gap-2 text-xs text-red-700 dark:text-red-400"
        >
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{createError}</span>
        </div>
      )}
    </form>
  );
}
