import { Building2, GitFork, LogOut, Play, Square, UserPlus } from 'lucide-react';
import type { BatchProgress, ResultTab } from './types';

interface TokenAccessSummaryTabsProps {
  activeTab: ResultTab;
  orgCount: number;
  scopedRepoCount: number;
  missingAccessOrgCount: number;
  joinedOrgCount: number;
  batchProgress: BatchProgress | null;
  stopping: boolean;
  isRunning: boolean;
  onSelectTab: (tab: ResultTab) => void;
  onStopBatch: () => void;
  onGrantMissingOrgs: () => void;
  onLeaveJoinedOrgs: () => void;
  onCheckAllOrgs: () => void;
  onCheckAllRepos: () => void;
}

export function TokenAccessSummaryTabs({
  activeTab,
  orgCount,
  scopedRepoCount,
  missingAccessOrgCount,
  joinedOrgCount,
  batchProgress,
  stopping,
  isRunning,
  onSelectTab,
  onStopBatch,
  onGrantMissingOrgs,
  onLeaveJoinedOrgs,
  onCheckAllOrgs,
  onCheckAllRepos,
}: TokenAccessSummaryTabsProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-3">
      <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5 text-xs font-medium self-start">
        <button
          type="button"
          disabled={isRunning}
          onClick={() => onSelectTab('organizations')}
          className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors disabled:opacity-50 ${
            activeTab === 'organizations'
              ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <Building2 className="h-3.5 w-3.5" />
          <span>Organizations ({orgCount})</span>
        </button>
        <button
          type="button"
          disabled={isRunning}
          onClick={() => onSelectTab('repositories')}
          className={`cursor-pointer inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors disabled:opacity-50 ${
            activeTab === 'repositories'
              ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <GitFork className="h-3.5 w-3.5" />
          <span>Repositories ({scopedRepoCount})</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {batchProgress ? (
          <button
            type="button"
            onClick={onStopBatch}
            disabled={stopping}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-1.5 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 disabled:opacity-50 transition-colors"
          >
            <Square className="h-3.5 w-3.5" />
            {stopping
              ? 'Đang dừng...'
              : batchProgress.mode === 'grant-orgs'
                ? 'Dừng cấp quyền'
                : batchProgress.mode === 'leave-orgs'
                  ? 'Dừng rời Org'
                  : 'Dừng kiểm tra'}
          </button>
        ) : activeTab === 'organizations' ? (
          <>
            {missingAccessOrgCount > 0 && (
              <button
                type="button"
                disabled={isRunning}
                onClick={onGrantMissingOrgs}
                title="Tự động đọc admin từ owner_account_usernames của từng org, tìm token active tương ứng, mời hoặc nâng cấp lên quyền admin và đồng ý luôn"
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500 px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Cấp quyền Admin ({missingAccessOrgCount})
              </button>
            )}
            {joinedOrgCount > 0 && (
              <button
                type="button"
                disabled={isRunning}
                onClick={onLeaveJoinedOrgs}
                title="Tự động chạy vòng lặp rời từng Organization đang tham gia (ưu tiên token admin khác của org, fallback tự rời nếu đang là admin)"
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 dark:bg-rose-600 dark:hover:bg-rose-500 px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <LogOut className="h-3.5 w-3.5" />
                Rời tất cả Org ({joinedOrgCount})
              </button>
            )}
            <button
              type="button"
              disabled={isRunning || orgCount === 0}
              onClick={onCheckAllOrgs}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5" />
              Kiểm tra tất cả Org ({orgCount})
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={isRunning || scopedRepoCount === 0}
            onClick={onCheckAllRepos}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            <Play className="h-3.5 w-3.5" />
            Kiểm tra tất cả Repo ({scopedRepoCount})
          </button>
        )}
      </div>
    </div>
  );
}
