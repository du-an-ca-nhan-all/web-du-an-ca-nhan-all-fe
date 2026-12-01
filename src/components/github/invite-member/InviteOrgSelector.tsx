import { Building2, Loader2, RefreshCw } from 'lucide-react';
import type { GitHubOrgInvitationResponse } from '../../../api';
import type { OrgMode } from './types';

interface InviteOrgSelectorProps {
  inviterLabel: string;
  managedOrgs: GitHubOrgInvitationResponse[];
  orgsLoading: boolean;
  orgMode: OrgMode;
  selectedOrg: string;
  selectedMultiOrgs: Set<string>;
  allMultiSelected: boolean;
  submitting: boolean;
  onReloadOrgs: () => void;
  onOrgModeChange: (mode: OrgMode) => void;
  onSelectedOrgChange: (org: string) => void;
  onToggleMultiOrg: (orgSlug: string) => void;
  onToggleAllMultiOrgs: () => void;
}

export function InviteOrgSelector({
  inviterLabel,
  managedOrgs,
  orgsLoading,
  orgMode,
  selectedOrg,
  selectedMultiOrgs,
  allMultiSelected,
  submitting,
  onReloadOrgs,
  onOrgModeChange,
  onSelectedOrgChange,
  onToggleMultiOrg,
  onToggleAllMultiOrgs,
}: InviteOrgSelectorProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
            Organization quản lý ({managedOrgs.length}) <span className="text-red-500">*</span>
          </span>
          <button
            type="button"
            onClick={onReloadOrgs}
            disabled={orgsLoading || submitting}
            title="Tải lại danh sách Organization quản lý"
            className="cursor-pointer rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-40 transition-colors"
          >
            <RefreshCw className={`h-3 w-3 ${orgsLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {managedOrgs.length > 1 && (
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

      {orgsLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 py-6 text-xs text-slate-500 dark:text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin text-blue-600 dark:text-blue-400" />
          <span>Đang tải các Organization do {inviterLabel} quản lý...</span>
        </div>
      ) : managedOrgs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 px-4 py-6 text-center">
          <Building2 className="mx-auto h-5 w-5 text-slate-400" />
          <p className="mt-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
            Token này không quản lý Organization nào
          </p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Chỉ tài khoản có vai trò <span className="font-mono font-medium">admin</span> trong
            Organization mới có quyền gửi lời mời thành viên.
          </p>
        </div>
      ) : orgMode === 'single' ? (
        <select
          value={selectedOrg}
          disabled={submitting}
          onChange={(e) => onSelectedOrgChange(e.target.value)}
          aria-label="Chọn Organization quản lý"
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
        >
          {managedOrgs.map((o) => {
            const slug = o.org!.trim();
            return (
              <option key={slug} value={slug}>
                {slug} ({o.role || 'admin'})
              </option>
            );
          })}
        </select>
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
                Chọn tất cả ({selectedMultiOrgs.size}/{managedOrgs.length})
              </span>
            </label>
          </div>
          <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {managedOrgs.map((o) => {
              const slug = o.org!.trim();
              const checked = selectedMultiOrgs.has(slug);
              return (
                <label
                  key={slug}
                  className="flex items-center justify-between gap-2.5 px-3.5 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={submitting}
                      onChange={() => onToggleMultiOrg(slug)}
                      className="h-3.5 w-3.5 rounded border-slate-300 dark:border-slate-700 accent-blue-600 shrink-0"
                    />
                    {o.avatarUrl && (
                      <img
                        src={o.avatarUrl}
                        alt={slug}
                        className="h-5 w-5 rounded border border-slate-200 dark:border-slate-700 object-cover shrink-0 bg-white"
                      />
                    )}
                    <span className="font-mono font-medium text-slate-900 dark:text-slate-100 truncate">
                      {slug}
                    </span>
                  </div>
                  <span className="rounded bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 font-mono text-[10px] font-medium text-indigo-700 dark:text-indigo-300 shrink-0">
                    {o.role || 'admin'}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
