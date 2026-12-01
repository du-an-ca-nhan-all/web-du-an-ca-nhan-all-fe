import { Building2, CheckCircle2, ExternalLink } from 'lucide-react';
import type { GitHubAccessibleOrgResponse } from '../../../api';
import { buildGitHubOrgUrl } from '../../../utils/github';

interface ImportOrgListItemProps {
  item: GitHubAccessibleOrgResponse;
  isSelected: boolean;
  importing: boolean;
  onToggle: (slug: string) => void;
}

export function ImportOrgListItem({
  item,
  isSelected,
  importing,
  onToggle,
}: ImportOrgListItemProps) {
  const slug = item.org || '';
  const isImported = Boolean(item.imported);

  return (
    <label
      className={`flex items-start gap-3 px-4 py-3 transition-colors ${
        isImported
          ? 'bg-slate-50/50 dark:bg-slate-900/30 cursor-default'
          : isSelected
            ? 'bg-blue-50/60 dark:bg-blue-950/25 cursor-pointer'
            : 'hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer'
      }`}
    >
      <input
        type="checkbox"
        checked={isImported || isSelected}
        disabled={isImported || importing || !slug}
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

      <div className="shrink-0">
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
    </label>
  );
}
