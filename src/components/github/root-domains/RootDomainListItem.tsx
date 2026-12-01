import { ExternalLink, Loader2, Trash2 } from 'lucide-react';
import type { RootDomainEntity } from '../../../api';
import { formatDateTime } from '../../../utils/format';
import { buildDomainHref } from '../../../utils/github';

interface RootDomainListItemProps {
  item: RootDomainEntity;
  isConfirming: boolean;
  isDeleting: boolean;
  onRequestDelete: (id: number) => void;
  onCancelDelete: () => void;
  onConfirmDelete: (item: RootDomainEntity) => void;
}

export function RootDomainListItem({
  item,
  isConfirming,
  isDeleting,
  onRequestDelete,
  onCancelDelete,
  onConfirmDelete,
}: RootDomainListItemProps) {
  const href = buildDomainHref(item.domain);

  return (
    <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
      <td className="py-3.5 pl-5 pr-3 text-right font-mono tabular-nums text-slate-400 dark:text-slate-500">
        #{item.id ?? '—'}
      </td>
      <td className="py-3.5 px-4 whitespace-nowrap">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            <span>{item.domain}</span>
            <ExternalLink className="h-3 w-3 shrink-0" />
          </a>
        ) : (
          <span className="font-mono text-slate-800 dark:text-slate-200">—</span>
        )}
      </td>
      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
        {item.description || '—'}
      </td>
      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
        {formatDateTime(item.createdAt)}
      </td>
      <td className="py-3.5 pl-4 pr-5 text-right whitespace-nowrap">
        {item.id !== undefined ? (
          isConfirming ? (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onConfirmDelete(item)}
                disabled={isDeleting}
                className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-red-600 hover:bg-red-700 px-2.5 py-1 text-xs font-medium text-white disabled:opacity-60 transition-colors"
              >
                {isDeleting && <Loader2 className="h-3 w-3 animate-spin" />}
                Xác nhận
              </button>
              <button
                type="button"
                onClick={onCancelDelete}
                disabled={isDeleting}
                className="cursor-pointer rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Hủy
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onRequestDelete(item.id!)}
              className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-800 px-2.5 py-1 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/35 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Xóa
            </button>
          )
        ) : (
          '—'
        )}
      </td>
    </tr>
  );
}
