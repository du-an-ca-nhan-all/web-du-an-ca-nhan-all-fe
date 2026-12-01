import { AlertCircle, Globe, RefreshCw } from 'lucide-react';
import type { RootDomainEntity } from '../../api';
import { RootDomainCreateForm } from './root-domains/RootDomainCreateForm';
import { RootDomainListItem } from './root-domains/RootDomainListItem';
import { useRootDomainsActions } from './root-domains/useRootDomainsActions';

interface RootDomainsPanelProps {
  rootDomains: RootDomainEntity[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onAuthFailure: (message: string) => void;
}

export function RootDomainsPanel({
  rootDomains,
  loading,
  error,
  onRefresh,
  onAuthFailure,
}: RootDomainsPanelProps) {
  const {
    domainInput,
    setDomainInput,
    descriptionInput,
    setDescriptionInput,
    creating,
    createError,
    confirmDeleteId,
    setConfirmDeleteId,
    deletingId,
    deleteError,
    handleCreate,
    handleDelete,
  } = useRootDomainsActions({ onRefresh, onAuthFailure });

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Danh sách Tên miền gốc ({rootDomains.length})
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Dùng để tự động tạo subdomain{' '}
            <span className="font-mono text-slate-700 dark:text-slate-300">
              {'{repo}'}.{'{rootDomain}'}
            </span>{' '}
            khi cấu hình GitHub Pages.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap self-start sm:self-auto"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Tải lại
        </button>
      </div>

      {/* Compact Inline Quick-Add Bar */}
      <RootDomainCreateForm
        domainInput={domainInput}
        descriptionInput={descriptionInput}
        creating={creating}
        createError={createError}
        onDomainInputChange={setDomainInput}
        onDescriptionInputChange={setDescriptionInput}
        onSubmit={(event) => void handleCreate(event)}
      />

      {(error || deleteError) && (
        <div
          role="alert"
          className="mx-5 my-4 flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{deleteError || error}</span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="py-3 pl-5 pr-3 w-16 text-right whitespace-nowrap">ID</th>
              <th className="py-3 px-4 whitespace-nowrap">Root Domain</th>
              <th className="py-3 px-4 whitespace-nowrap">Mô tả</th>
              <th className="py-3 px-4 whitespace-nowrap">Ngày tạo</th>
              <th className="py-3 pl-4 pr-5 text-right whitespace-nowrap">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
            {loading && rootDomains.length === 0 ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <tr key={idx} className="h-[46px]">
                  <td className="py-3 pl-5 pr-3 text-right">
                    <div className="ml-auto h-3.5 w-8 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3.5 w-36 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3.5 w-44 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                  <td className="py-3 px-4">
                    <div className="h-3.5 w-28 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                  <td className="py-3 pl-4 pr-5 text-right">
                    <div className="ml-auto h-3.5 w-14 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                  </td>
                </tr>
              ))
            ) : rootDomains.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400">
                    <Globe className="h-5 w-5" />
                  </div>
                  <p className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Chưa có tên miền gốc nào
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Nhập domain ở thanh phía trên để thêm tên miền gốc đầu tiên.
                  </p>
                </td>
              </tr>
            ) : (
              rootDomains.map((item) => (
                <RootDomainListItem
                  key={item.id ?? item.domain}
                  item={item}
                  isConfirming={confirmDeleteId === item.id}
                  isDeleting={deletingId === item.id}
                  onRequestDelete={(id) => setConfirmDeleteId(id)}
                  onCancelDelete={() => setConfirmDeleteId(null)}
                  onConfirmDelete={(target) => void handleDelete(target)}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
