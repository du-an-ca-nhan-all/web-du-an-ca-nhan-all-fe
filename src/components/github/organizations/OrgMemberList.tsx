import { CheckCircle2, Loader2, Users, X } from 'lucide-react';
import type { OrganizationAccountRole } from '../../../api';
import { buildGitHubEncodedUrl, buildMemberKey, isAdminMember } from './utils';

interface OrgMemberListProps {
  orgSlug: string;
  members: OrganizationAccountRole[];
  activeTokenUsernames: Set<string>;
  confirmRemoveKey: string | null;
  removingKey: string | null;
  onRequestRemove: (memberKey: string) => void;
  onConfirmRemove: (username: string) => void;
  onCancelRemove: () => void;
}

export function OrgMemberList({
  orgSlug,
  members,
  activeTokenUsernames,
  confirmRemoveKey,
  removingKey,
  onRequestRemove,
  onConfirmRemove,
  onCancelRemove,
}: OrgMemberListProps) {
  return (
    <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-[#090D16]/70 p-3">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
          <Users className="h-3.5 w-3.5" />
          Danh sách thành viên đã đồng bộ ({members.length})
        </span>
        {members.length > 0 && (
          <span className="text-[10px] text-slate-400 dark:text-slate-500">
            Chấm xanh = có token active trong hệ thống
          </span>
        )}
      </div>

      {members.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Chưa có dữ liệu thành viên. Nhấn <strong>Pull thành viên</strong> để tải từ GitHub.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {members.map((member) => {
            const username = member.accountUsername!.trim();
            const isAdmin = isAdminMember(member);
            const hasActiveToken = activeTokenUsernames.has(username.toLowerCase());
            const memberKey = buildMemberKey(orgSlug, username);
            const isConfirming = confirmRemoveKey === memberKey;
            const isRemoving = removingKey === memberKey;

            return (
              <div
                key={memberKey}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                  isAdmin
                    ? 'border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/35 text-indigo-950 dark:text-indigo-200'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-slate-800 dark:text-slate-200'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                    hasActiveToken ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                  }`}
                  title={
                    hasActiveToken
                      ? 'Có token active tương ứng trong hệ thống'
                      : 'Không tìm thấy token active tương ứng'
                  }
                />
                <a
                  href={buildGitHubEncodedUrl(username)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono font-medium hover:underline"
                >
                  @{username}
                </a>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                    isAdmin
                      ? 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {member.role || (isAdmin ? 'admin' : 'member')}
                </span>

                {isConfirming ? (
                  <span className="inline-flex items-center gap-1 ml-1 pl-1.5 border-l border-slate-200 dark:border-slate-700">
                    <button
                      type="button"
                      disabled={isRemoving}
                      onClick={() => onConfirmRemove(username)}
                      className="cursor-pointer inline-flex items-center gap-0.5 rounded bg-red-600 hover:bg-red-700 px-1.5 py-0.5 text-[10px] font-medium text-white disabled:opacity-50"
                    >
                      {isRemoving ? (
                        <Loader2 className="h-2.5 w-2.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-2.5 w-2.5" />
                      )}
                      Xoá
                    </button>
                    <button
                      type="button"
                      disabled={isRemoving}
                      onClick={onCancelRemove}
                      className="cursor-pointer rounded px-1 py-0.5 text-[10px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    >
                      Hủy
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={Boolean(removingKey)}
                    onClick={() => onRequestRemove(memberKey)}
                    title={`Xoá @${username} khỏi ${orgSlug}`}
                    aria-label={`Xoá @${username} khỏi ${orgSlug}`}
                    className="cursor-pointer ml-0.5 rounded p-0.5 text-slate-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950/60 dark:hover:text-red-400 disabled:opacity-40 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
