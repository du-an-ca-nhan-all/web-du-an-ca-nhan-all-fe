import { useEffect } from 'react';
import { Loader2, ShieldAlert, Trash2, X } from 'lucide-react';
import { DeleteConfirmBody } from './DeleteConfirmBody';
import {
  ExistenceStatusBadge,
  isUnavailableOnGitHub,
  type ExistenceStatusValue,
} from './existenceStatus';

export type DeleteConfirmTarget =
  | {
      kind: 'org';
      org: string;
      repoCount: number;
      status: ExistenceStatusValue;
    }
  | {
      kind: 'repo';
      org: string;
      repoName: string;
      status: ExistenceStatusValue;
    }
  | {
      kind: 'bulk-orgs';
      orgs: Array<{ org: string; repoCount: number }>;
      totalReposCount: number;
      targetStatus: 'DELETED' | 'FLAGGED';
    }
  | {
      kind: 'bulk-repos';
      repos: Array<{ id?: number; fullRepository: string }>;
      scopeLabel: string;
      targetStatus: 'DELETED' | 'FLAGGED';
    };

interface DeleteConfirmModalProps {
  target: DeleteConfirmTarget | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  target,
  deleting,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!target || deleting) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, deleting, onCancel]);

  if (!target) return null;

  const isElevatedWarning =
    (target.kind === 'org' || target.kind === 'repo') &&
    !isUnavailableOnGitHub(target.status);

  const bulkStatusText =
    (target.kind === 'bulk-orgs' || target.kind === 'bulk-repos') &&
    target.targetStatus === 'FLAGGED'
      ? 'bị gắn cờ'
      : 'đã bị xoá';

  const title =
    target.kind === 'org'
      ? `Xoá Organization "${target.org}"`
      : target.kind === 'repo'
        ? `Xoá Repository "${target.org}/${target.repoName}"`
        : target.kind === 'bulk-orgs'
          ? `Xoá ${target.orgs.length} Organization ${bulkStatusText}`
          : `Xoá ${target.repos.length} Repository ${bulkStatusText}`;

  const confirmLabel =
    target.kind === 'org'
      ? `Xoá Org & ${target.repoCount} repo`
      : target.kind === 'repo'
        ? 'Xác nhận xoá Repo'
        : target.kind === 'bulk-orgs'
          ? `Xoá ${target.orgs.length} Org (${target.totalReposCount} repo)`
          : `Xoá ${target.repos.length} Repository`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      onClick={() => {
        if (!deleting) onCancel();
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                isElevatedWarning
                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                  : 'bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400'
              }`}
            >
              {isElevatedWarning ? (
                <ShieldAlert className="h-5 w-5" />
              ) : (
                <Trash2 className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <h3
                id="delete-confirm-title"
                className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 break-words"
              >
                {title}
              </h3>
              {(target.kind === 'org' || target.kind === 'repo') && (
                <div className="mt-1.5">
                  <ExistenceStatusBadge status={target.status} compact />
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            aria-label="Đóng hộp thoại xác nhận"
            className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <DeleteConfirmBody target={target} isElevatedWarning={isElevatedWarning} />

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-5 py-3">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-700 px-3.5 py-1.5 text-xs font-medium text-white shadow-xs disabled:opacity-60 transition-colors"
          >
            {deleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" />
            )}
            <span>{deleting ? 'Đang xoá...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
