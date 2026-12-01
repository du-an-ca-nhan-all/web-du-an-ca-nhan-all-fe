import type { FormEvent } from 'react';
import {
  Building2,
  CloudDownload,
  ExternalLink,
  GitFork,
  Loader2,
  Shield,
  UserMinus,
  UserPlus,
} from 'lucide-react';
import type { OrganizationEntity } from '../../../api';
import { formatShortDate } from '../../../utils/format';
import { OrgManualRemoveForm } from './OrgManualRemoveForm';
import { OrgMemberList } from './OrgMemberList';
import {
  buildGitHubEncodedUrl,
  buildMemberKey,
  isAdminMember,
  sortOrgMembers,
} from './utils';

interface OrganizationCardProps {
  orgItem: OrganizationEntity;
  repoCount: number;
  activeTokenUsernames: Set<string>;
  pullingAll: boolean;
  pullingOrgSlug: string | null;
  confirmRemoveKey: string | null;
  removingKey: string | null;
  isManualRemoveOpen: boolean;
  manualRemoveUsername: string;
  onJumpToOrgRepos: (org: string) => void;
  onPullSingleOrg: (orgSlug: string) => void;
  onOpenInvite: (orgSlug: string) => void;
  onToggleManualRemove: (orgSlug: string) => void;
  onManualRemoveUsernameChange: (value: string) => void;
  onManualRemoveSubmit: (event: FormEvent, orgSlug: string) => void;
  onCloseManualRemove: () => void;
  onRequestRemoveMember: (memberKey: string) => void;
  onConfirmRemoveMember: (orgSlug: string, username: string) => void;
  onCancelRemoveMember: () => void;
}

export function OrganizationCard({
  orgItem,
  repoCount,
  activeTokenUsernames,
  pullingAll,
  pullingOrgSlug,
  confirmRemoveKey,
  removingKey,
  isManualRemoveOpen,
  manualRemoveUsername,
  onJumpToOrgRepos,
  onPullSingleOrg,
  onOpenInvite,
  onToggleManualRemove,
  onManualRemoveUsernameChange,
  onManualRemoveSubmit,
  onCloseManualRemove,
  onRequestRemoveMember,
  onConfirmRemoveMember,
  onCancelRemoveMember,
}: OrganizationCardProps) {
  const slug = (orgItem.org || '').trim();
  const members = sortOrgMembers(orgItem.ownerAccountUsernames);
  const admins = members.filter(isAdminMember);
  const regularMembers = members.filter((m) => !isAdminMember(m));
  const isPullingThis = pullingOrgSlug === slug;
  const isManualRemoving =
    isManualRemoveOpen && removingKey === buildMemberKey(slug, manualRemoveUsername);

  return (
    <div className="p-5 hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={buildGitHubEncodedUrl(slug)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
              <span>{slug}</span>
              <ExternalLink className="h-3 w-3 text-slate-400" />
            </a>

            {orgItem.name && orgItem.name !== slug && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                ({orgItem.name})
              </span>
            )}

            <button
              type="button"
              onClick={() => onJumpToOrgRepos(slug)}
              className="cursor-pointer inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#090D16] px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-300 hover:border-blue-300 hover:text-blue-600 dark:hover:border-blue-800 dark:hover:text-blue-400 transition-colors"
              title="Xem danh sách repository của Organization này"
            >
              <GitFork className="h-3 w-3" />
              <span>{repoCount} repo</span>
            </button>

            {admins.length > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                <Shield className="h-3 w-3" />
                {admins.length} admin
                {regularMembers.length > 0 ? ` · ${regularMembers.length} member` : ''}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/35 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                Chưa pull admin
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
            {orgItem.description && <span>{orgItem.description}</span>}
            {orgItem.createdAt && (
              <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500">
                Liên kết: {formatShortDate(orgItem.createdAt)}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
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
        </div>
      </div>

      {isManualRemoveOpen && (
        <OrgManualRemoveForm
          username={manualRemoveUsername}
          isRemoving={isManualRemoving}
          onUsernameChange={onManualRemoveUsernameChange}
          onSubmit={(e) => onManualRemoveSubmit(e, slug)}
          onCancel={onCloseManualRemove}
        />
      )}

      <OrgMemberList
        orgSlug={slug}
        members={members}
        activeTokenUsernames={activeTokenUsernames}
        confirmRemoveKey={confirmRemoveKey}
        removingKey={removingKey}
        onRequestRemove={onRequestRemoveMember}
        onConfirmRemove={(username) => onConfirmRemoveMember(slug, username)}
        onCancelRemove={onCancelRemoveMember}
      />
    </div>
  );
}
