import {
  CloudDownload,
  Loader2,
  ShieldCheck,
  Trash2,
  UserMinus,
  UserPlus,
} from 'lucide-react';
import type { GitHubOrganizationResponse } from '../../../api';

interface OrganizationCardActionsProps {
  orgItem: GitHubOrganizationResponse;
  slug: string;
  repoCount: number;
  isDeleted: boolean;
  pullingAll: boolean;
  pullingOrgSlug: string | null;
  checkingAllOrgs: boolean;
  checkingOrgSlug: string | null;
  isManualRemoveOpen: boolean;
  onCheckSingleOrg: (orgSlug: string) => void;
  onRequestDeleteOrg: (orgItem: GitHubOrganizationResponse, repoCount: number) => void;
  onPullSingleOrg: (orgSlug: string) => void;
  onOpenInvite: (orgSlug: string) => void;
  onToggleManualRemove: (orgSlug: string) => void;
}

export function OrganizationCardActions({
  orgItem,
  slug,
  repoCount,
  isDeleted,
  pullingAll,
  pullingOrgSlug,
  checkingAllOrgs,
  checkingOrgSlug,
  isManualRemoveOpen,
  onCheckSingleOrg,
  onRequestDeleteOrg,
  onPullSingleOrg,
  onOpenInvite,
  onToggleManualRemove,
}: OrganizationCardActionsProps) {
  const isPullingThis = pullingOrgSlug === slug;
  const isCheckingThis = checkingOrgSlug === slug;

  return (
    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
      <button
        type="button"
        disabled={checkingAllOrgs || Boolean(checkingOrgSlug)}
        onClick={() => onCheckSingleOrg(slug)}
        className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
      >
        {isCheckingThis ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
        ) : (
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
        )}
        Kiểm tra
      </button>

      <button
        type="button"
        disabled={pullingAll || Boolean(pullingOrgSlug)}
        onClick={() => onPullSingleOrg(slug)}
        className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
      >
        {isPullingThis ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
        ) : (
          <CloudDownload className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
        )}
        Pull thành viên
      </button>

      <button
        type="button"
        onClick={() => onOpenInvite(slug)}
        className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
      >
        <UserPlus className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
        Mời
      </button>

      <button
        type="button"
        onClick={() => onToggleManualRemove(slug)}
        className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
          isManualRemoveOpen
            ? 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] text-slate-700 dark:text-slate-300 hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:hover:border-red-900/60 dark:hover:bg-red-950/35 dark:hover:text-red-400'
        }`}
        title="Xoá thành viên hoặc hủy lời mời đang chờ theo GitHub username"
      >
        <UserMinus className="h-3.5 w-3.5" />
        Xoá / Hủy mời
      </button>

      <button
        type="button"
        onClick={() => onRequestDeleteOrg(orgItem, repoCount)}
        className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
          isDeleted
            ? 'bg-red-600 hover:bg-red-700 text-white'
            : 'border border-red-200 dark:border-red-900/60 bg-white dark:bg-[#090D16] text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/35'
        }`}
        title={`Xoá Organization ${slug} và toàn bộ ${repoCount} repository con khỏi hệ thống`}
      >
        <Trash2 className="h-3.5 w-3.5" />
        Xoá Org
      </button>
    </div>
  );
}
