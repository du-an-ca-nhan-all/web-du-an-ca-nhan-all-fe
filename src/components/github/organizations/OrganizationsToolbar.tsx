import {
  CloudDownload,
  Flag,
  RefreshCw,
  Search,
  ShieldCheck,
  Square,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import type { GitHubTokenResponse } from '../../../api';
import { type ExistenceFilter } from '../existence/existenceStatus';
import { ExistenceFilterPills } from '../existence/ExistenceFilterPills';
import type { ExistenceCheckBannerState } from '../existence/ExistenceCheckBanner';
import type { SyncSummaryState } from './types';

interface OrganizationsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  existenceFilter: ExistenceFilter;
  onExistenceFilterChange: (filter: ExistenceFilter) => void;
  visibleCount: number;
  deletedOrgsCount: number;
  flaggedOrgsCount: number;
  activeTokens: GitHubTokenResponse[];
  pullTokenId: string;
  onPullTokenChange: (tokenId: string) => void;
  pullingAll: boolean;
  stoppingPull: boolean;
  pullingOrgSlug: string | null;
  syncSummary: SyncSummaryState | null;
  checkingAllOrgs: boolean;
  stoppingCheck: boolean;
  checkingOrgSlug: string | null;
  checkSummary: ExistenceCheckBannerState | null;
  allOrgCount: number;
  organizationsCount: number;
  onStopBatchPull: () => void;
  onPullAllOrgs: () => void;
  onStopBatchCheck: () => void;
  onCheckAllOrgs: () => void;
  onDeleteAllDeletedOrgs: () => void;
  onDeleteAllFlaggedOrgs: () => void;
  onOpenInviteModal: () => void;
  onRefreshOrganizations: () => void;
}

export function OrganizationsToolbar({
  search,
  onSearchChange,
  existenceFilter,
  onExistenceFilterChange,
  visibleCount,
  deletedOrgsCount,
  flaggedOrgsCount,
  activeTokens,
  pullTokenId,
  onPullTokenChange,
  pullingAll,
  stoppingPull,
  pullingOrgSlug,
  syncSummary,
  checkingAllOrgs,
  stoppingCheck,
  checkingOrgSlug,
  checkSummary,
  allOrgCount,
  organizationsCount,
  onStopBatchPull,
  onPullAllOrgs,
  onStopBatchCheck,
  onCheckAllOrgs,
  onDeleteAllDeletedOrgs,
  onDeleteAllFlaggedOrgs,
  onOpenInviteModal,
  onRefreshOrganizations,
}: OrganizationsToolbarProps) {
  return (
    <div className="flex flex-col gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0">
          <div className="relative flex-1 max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Tìm tên org, mô tả hoặc @username thành viên..."
              aria-label="Tìm kiếm organization"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#090D16] pl-8.5 pr-7 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-[#090D16] focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-colors"
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Xóa từ khóa tìm kiếm"
                className="cursor-pointer absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {activeTokens.length > 0 && (
            <select
              value={pullTokenId}
              onChange={(e) => onPullTokenChange(e.target.value)}
              disabled={pullingAll || Boolean(pullingOrgSlug)}
              aria-label="Chọn token dùng khi pull thành viên Organization"
              title="Token dùng khi nhấn Pull thành viên cho từng Org hoặc Pull tất cả"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-2.5 py-2 font-mono text-xs text-slate-700 dark:text-slate-300 focus:border-blue-600 focus:outline-none disabled:opacity-50 sm:max-w-[230px]"
            >
              <option value="">Token pull: Tự động chọn</option>
              {activeTokens.map((t) => (
                <option key={t.id} value={t.id || ''}>
                  {t.accountUsername ? `@${t.accountUsername}` : t.tokenPreview || t.id}
                  {t.isSuperToken ? ' (Super)' : ''}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {checkingAllOrgs ? (
            <button
              type="button"
              disabled={stoppingCheck}
              onClick={onStopBatchCheck}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/85 dark:bg-red-950/40 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              {stoppingCheck
                ? 'Đang dừng...'
                : `Dừng (${checkSummary?.completed ?? 0}/${checkSummary?.total ?? allOrgCount})`}
            </button>
          ) : (
            <button
              type="button"
              disabled={Boolean(checkingOrgSlug) || allOrgCount === 0}
              onClick={onCheckAllOrgs}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/75 dark:bg-emerald-950/35 px-3 py-2 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Kiểm tra tồn tại
            </button>
          )}

          {flaggedOrgsCount > 0 && (
            <button
              type="button"
              disabled={checkingAllOrgs}
              onClick={onDeleteAllFlaggedOrgs}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 px-3 py-2 text-xs font-medium text-white shadow-xs disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Flag className="h-3.5 w-3.5" />
              Xoá Org bị gắn cờ ({flaggedOrgsCount})
            </button>
          )}

          {deletedOrgsCount > 0 && (
            <button
              type="button"
              disabled={checkingAllOrgs}
              onClick={onDeleteAllDeletedOrgs}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-700 px-3 py-2 text-xs font-medium text-white shadow-xs disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xoá Org đã bị xoá ({deletedOrgsCount})
            </button>
          )}

          {pullingAll ? (
            <button
              type="button"
              disabled={stoppingPull}
              onClick={onStopBatchPull}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/85 dark:bg-red-950/40 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              {stoppingPull
                ? 'Đang dừng...'
                : `Dừng (${syncSummary?.completed ?? 0}/${syncSummary?.total ?? allOrgCount})`}
            </button>
          ) : (
            <button
              type="button"
              disabled={Boolean(pullingOrgSlug) || allOrgCount === 0}
              onClick={onPullAllOrgs}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/75 dark:bg-indigo-950/35 px-3 py-2 text-xs font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <CloudDownload className="h-3.5 w-3.5" />
              Pull tất cả thành viên
            </button>
          )}

          <button
            type="button"
            disabled={organizationsCount === 0}
            onClick={onOpenInviteModal}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-2 text-xs font-medium text-white shadow-xs disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Mời thành viên
          </button>

          <button
            type="button"
            onClick={onRefreshOrganizations}
            title="Tải lại danh sách Organization"
            aria-label="Tải lại danh sách Organization"
            className="cursor-pointer inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <ExistenceFilterPills
          value={existenceFilter}
          deletedCount={deletedOrgsCount}
          flaggedCount={flaggedOrgsCount}
          onChange={onExistenceFilterChange}
        />

        <span className="text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
          Hiển thị{' '}
          <strong className="font-mono text-slate-700 dark:text-slate-300">
            {visibleCount}
          </strong>{' '}
          / {organizationsCount} organization
        </span>
      </div>
    </div>
  );
}
