import { AlertTriangle, Building2, Shield } from 'lucide-react';
import type { OrgMode, ValidOrganizationItem } from './types';

interface AutoInviteOrgChecklistProps {
  validOrgs: ValidOrganizationItem[];
  orgMode: OrgMode;
  selectedOrg: string;
  selectedOrgInfo: ValidOrganizationItem | undefined;
  selectedMultiOrgs: Set<string>;
  allMultiSelected: boolean;
  submitting: boolean;
  onOrgModeChange: (mode: OrgMode) => void;
  onSelectedOrgChange: (org: string) => void;
  onToggleMultiOrg: (slug: string) => void;
  onToggleAllMultiOrgs: () => void;
}

export function AutoInviteOrgChecklist({
  validOrgs,
  orgMode,
  selectedOrg,
  selectedOrgInfo,
  selectedMultiOrgs,
  allMultiSelected,
  submitting,
  onOrgModeChange,
  onSelectedOrgChange,
  onToggleMultiOrg,
  onToggleAllMultiOrgs,
}: AutoInviteOrgChecklistProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
          Organization đích ({validOrgs.length}) <span className="text-red-500">*</span>
        </span>
        {validOrgs.length > 1 && (
          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-medium">
            <button
              type="button"
              disabled={submitting}
              onClick={() => onOrgModeChange('single')}
              className={`cursor-pointer rounded-md px-2 py-1 transition-colors disabled:opacity-50 ${
                orgMode === 'single'
                  ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              1 Org
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => onOrgModeChange('multiple')}
              className={`cursor-pointer rounded-md px-2 py-1 transition-colors disabled:opacity-50 ${
                orgMode === 'multiple'
                  ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Nhiều Org ({selectedMultiOrgs.size})
            </button>
          </div>
        )}
      </div>

      {validOrgs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 py-6 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
          <Building2 className="mx-auto h-5 w-5 text-slate-400" />
          <p className="mt-2 font-medium text-slate-700 dark:text-slate-300">
            Chưa có Organization nào trong hệ thống.
          </p>
        </div>
      ) : orgMode === 'single' ? (
        <div className="space-y-2">
          <select
            value={selectedOrg}
            disabled={submitting}
            onChange={(e) => onSelectedOrgChange(e.target.value)}
            aria-label="Chọn Organization đích"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
          >
            {validOrgs.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.slug}{' '}
                {o.admins.length > 0
                  ? `(${o.admins.length} admin: ${o.admins.map((a) => `@${a}`).join(', ')})`
                  : '(chưa pull admin)'}
              </option>
            ))}
          </select>
          {selectedOrgInfo && selectedOrgInfo.admins.length === 0 && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/75 dark:bg-amber-950/25 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Organization này chưa có danh sách admin (
                <code className="font-mono">owner_account_usernames</code>). Hãy nhấn{' '}
                <strong>Pull thành viên</strong> trước để hệ thống tự tìm được token admin.
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 px-3.5 py-2 text-xs">
            <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={allMultiSelected}
                disabled={submitting}
                onChange={onToggleAllMultiOrgs}
                className="h-3.5 w-3.5 rounded border-slate-300 dark:border-slate-700 accent-blue-600"
              />
              <span>
                Chọn tất cả ({selectedMultiOrgs.size}/{validOrgs.length})
              </span>
            </label>
          </div>
          <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {validOrgs.map((o) => {
              const checked = selectedMultiOrgs.has(o.slug);
              return (
                <label
                  key={o.slug}
                  className="flex items-center justify-between gap-2.5 px-3.5 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={submitting}
                      onChange={() => onToggleMultiOrg(o.slug)}
                      className="h-3.5 w-3.5 rounded border-slate-300 dark:border-slate-700 accent-blue-600 shrink-0"
                    />
                    <span className="font-mono font-medium text-slate-900 dark:text-slate-100 truncate">
                      {o.slug}
                    </span>
                  </div>
                  {o.admins.length > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 font-mono text-[10px] font-medium text-indigo-700 dark:text-indigo-300 shrink-0">
                      <Shield className="h-2.5 w-2.5" />
                      {o.admins.length} admin
                    </span>
                  ) : (
                    <span className="rounded bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300 shrink-0">
                      Chưa pull admin
                    </span>
                  )}
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
