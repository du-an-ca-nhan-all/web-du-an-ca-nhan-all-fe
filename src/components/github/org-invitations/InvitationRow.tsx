import {
  Building2,
  Check,
  CheckCircle2,
  ExternalLink,
  Loader2,
  XCircle,
} from 'lucide-react';
import {
  GitHubOrgInvitationActionRequestActionEnum,
  type GitHubOrgInvitationResponse,
} from '../../../api';
import { buildGitHubOrgUrl } from '../../../utils/github';
import { isPendingInvitation } from './invitationHelpers';

interface InvitationRowProps {
  item: GitHubOrgInvitationResponse;
  actingKey: string | null;
  confirmDeclineOrg: string | null;
  isBusy: boolean;
  onRespond: (org: string, action: GitHubOrgInvitationActionRequestActionEnum) => void;
  onRequestDecline: (org: string) => void;
  onCancelDecline: () => void;
}

export function InvitationRow({
  item,
  actingKey,
  confirmDeclineOrg,
  isBusy,
  onRespond,
  onRequestDecline,
  onCancelDecline,
}: InvitationRowProps) {
  const org = item.org || '';
  const isPending = isPendingInvitation(item);
  const isAccepting =
    actingKey === `${org}:${GitHubOrgInvitationActionRequestActionEnum.ACCEPT}`;
  const isDeclining =
    actingKey === `${org}:${GitHubOrgInvitationActionRequestActionEnum.DECLINE}`;
  const isConfirmingDecline = confirmDeclineOrg === org;
  const externalHref = item.invitationUrl || (org ? buildGitHubOrgUrl(org) : null);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors">
      <div className="flex items-start gap-3 min-w-0 flex-1">
        {item.avatarUrl ? (
          <img
            src={item.avatarUrl}
            alt={org}
            className="h-9 w-9 rounded-lg border border-slate-200 dark:border-slate-700 object-cover shrink-0 bg-white"
          />
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500 shrink-0">
            <Building2 className="h-4 w-4" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {externalHref ? (
              <a
                href={externalHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                <span>{org || '—'}</span>
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>
            ) : (
              <span className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                {org || '—'}
              </span>
            )}

            {item.role && (
              <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-600 dark:text-slate-300">
                {item.role}
              </span>
            )}

            {isPending ? (
              <span className="inline-flex items-center rounded-full border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/35 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
                Đang chờ
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-2.5 w-2.5" />
                Đã tham gia
              </span>
            )}
          </div>

          {item.description && (
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
              {item.description}
            </p>
          )}
        </div>
      </div>

      {/* Actions for pending invitations */}
      {isPending && org && (
        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
          {isConfirmingDecline ? (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={() =>
                  onRespond(org, GitHubOrgInvitationActionRequestActionEnum.DECLINE)
                }
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-red-600 hover:bg-red-700 px-2.5 py-1.5 text-xs font-medium text-white disabled:opacity-50 transition-colors"
              >
                {isDeclining ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <XCircle className="h-3.5 w-3.5" />
                )}
                Xác nhận từ chối
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={onCancelDecline}
                className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
              >
                Hủy
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={isBusy}
                onClick={() =>
                  onRespond(org, GitHubOrgInvitationActionRequestActionEnum.ACCEPT)
                }
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50 transition-colors"
              >
                {isAccepting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Check className="h-3.5 w-3.5" />
                )}
                Đồng ý
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => onRequestDecline(org)}
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/35 disabled:opacity-50 transition-colors"
              >
                <XCircle className="h-3.5 w-3.5" />
                Từ chối
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
