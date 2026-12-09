import {
  Building2,
  CheckCircle2,
  CloudDownload,
  ExternalLink,
  Loader2,
  XCircle,
} from 'lucide-react';
import type { GitHubAccessibleOrgResponse } from '../../../api';
import { buildGitHubOrgUrl } from '../../../utils/github';
import type { SyncSummaryItem } from '../organizations/types';
import { isAdminMember, sortOrgMembers } from '../organizations/utils';

interface ImportOrgListItemProps {
  item: GitHubAccessibleOrgResponse;
  isSelected: boolean;
  isBusy: boolean;
  isPullingThis: boolean;
  pullResult?: SyncSummaryItem;
  tokenLabel: string;
  onToggle: (slug: string) => void;
  onPullMembers: (slug: string) => void;
}

export function ImportOrgListItem({
  item,
  isSelected,
  isBusy,
  isPullingThis,
  pullResult,
  tokenLabel,
  onToggle,
  onPullMembers,
}: ImportOrgListItemProps) {
  const slug = item.org || '';
  const isImported = Boolean(item.imported);

  const pulledMembers =
    pullResult?.status === 'success' ? sortOrgMembers(pullResult.ownerAccountUsernames) : [];
  const pulledAdminsCount = pulledMembers.filter(isAdminMember).length;

  const rowInfo = (
    <>
      <input
        type="checkbox"
        checked={isImported || isSelected}
        disabled={isImported || isBusy || !slug}
        onChange={() => {
          if (slug && !isImported) onToggle(slug);
        }}
        className="mt-1 h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-500 disabled:opacity-60"
      />

      {item.avatarUrl ? (
        <img
          src={item.avatarUrl}
          alt={slug}
          className="h-8 w-8 rounded-lg border border-slate-200 dark:border-slate-700 object-cover shrink-0 bg-white"
        />
      ) : (
        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500 shrink-0">
          <Building2 className="h-4 w-4" />
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
            {slug || '—'}
          </span>
          {item.name && item.name !== slug && (
            <span className="text-xs text-slate-600 dark:text-slate-400">
              ({item.name})
            </span>
          )}
          {slug && (
            <a
              href={buildGitHubOrgUrl(slug)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
              title="Mở trên GitHub"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
          {pullResult?.status === 'success' && (
            <span className="inline-flex items-center rounded bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-900/60 px-1.5 py-0.5 font-mono text-[10px] font-medium text-indigo-700 dark:text-indigo-300">
              {pulledAdminsCount} admin / {pulledMembers.length} TV
            </span>
          )}
          {pullResult?.status === 'error' && (
            <span
              title={pullResult.message || 'Pull thành viên thất bại'}
              className="inline-flex items-center gap-0.5 rounded bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 px-1.5 py-0.5 text-[10px] font-medium text-red-700 dark:text-red-300"
            >
              <XCircle className="h-2.5 w-2.5 shrink-0" />
              Lỗi pull
            </span>
          )}
        </div>
        {item.description && (
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
            {item.description}
          </p>
        )}
        {item.githubOrgId !== undefined && (
          <p className="mt-0.5 font-mono text-[10px] text-slate-400 dark:text-slate-500">
            GitHub Org ID: {item.githubOrgId}
          </p>
        )}
      </div>
    </>
  );

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3 transition-colors ${
        isPullingThis
          ? 'bg-indigo-50/50 dark:bg-indigo-950/20'
          : isImported
            ? 'bg-slate-50/50 dark:bg-slate-900/30'
            : isSelected
              ? 'bg-blue-50/60 dark:bg-blue-950/25'
              : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
      }`}
    >
      {isImported ? (
        <div className="flex items-start gap-3 min-w-0 flex-1">{rowInfo}</div>
      ) : (
        <label className="flex items-start gap-3 min-w-0 flex-1 cursor-pointer">
          {rowInfo}
        </label>
      )}

      <div className="flex items-center gap-2 shrink-0">
        {isImported && slug && (
          <button
            type="button"
            disabled={isBusy}
            onClick={() => onPullMembers(slug)}
            title={`Pull danh sách thành viên cho ${slug} bằng token ${tokenLabel}`}
            className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-indigo-200 dark:border-indigo-900/60 bg-white dark:bg-[#090D16] px-2.5 py-1 text-[11px] font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 disabled:opacity-50 transition-colors whitespace-nowrap"
          >
            {isPullingThis ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <CloudDownload className="h-3 w-3" />
            )}
            {isPullingThis ? 'Đang pull...' : 'Pull thành viên'}
          </button>
        )}
        {isImported ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-3 w-3" />
            Đã import
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/35 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
            Chưa import
          </span>
        )}
      </div>
    </div>
  );
}
