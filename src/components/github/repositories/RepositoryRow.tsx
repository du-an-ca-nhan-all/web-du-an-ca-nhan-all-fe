import {
  Check,
  CloudDownload,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  Settings2,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import type { RepositoryEntity } from '../../../api';
import { formatShortDate } from '../../../utils/format';
import { buildDomainHref, buildGitHubRepoUrl } from '../../../utils/github';
import type { DefaultConfigTarget } from '../DefaultConfigModal';
import {
  ExistenceStatusBadge,
  isConfirmedDeleted,
  isConfirmedFlagged,
} from '../existence/existenceStatus';

export interface RepositoryIdentity {
  rowOrg: string;
  rowRepoName: string;
  slug: string;
}

export function resolveRepositoryIdentity(
  repo: RepositoryEntity,
  selectedOrgFilter: string
): RepositoryIdentity {
  const rowOrg = (
    repo.org ||
    (repo.fullRepository?.includes('/') ? repo.fullRepository.split('/')[0] : '') ||
    selectedOrgFilter
  ).trim();
  const rowRepoName = (
    repo.repoName ||
    (repo.fullRepository?.includes('/')
      ? repo.fullRepository.split('/')[1]
      : repo.fullRepository || '')
  ).trim();
  const slug = repo.fullRepository || `${rowOrg}/${rowRepoName}`;
  return { rowOrg, rowRepoName, slug };
}

interface RepositoryRowProps {
  repo: RepositoryEntity;
  selectedOrgFilter: string;
  pullingRepoKey: string | null;
  checkingBatch: boolean;
  checkingRepoKey: string | null;
  copiedKey: string | null;
  onCopyText: (value: string) => void;
  onOpenDefaultConfig: (target: DefaultConfigTarget) => void;
  onPullSingleRepoDomain: (org: string, repoName: string) => void;
  onCheckSingleRepo: (org: string, repoName: string) => void;
  onRequestDeleteRepo: (repo: RepositoryEntity) => void;
}

export function RepositoryRow({
  repo,
  selectedOrgFilter,
  pullingRepoKey,
  checkingBatch,
  checkingRepoKey,
  copiedKey,
  onCopyText,
  onOpenDefaultConfig,
  onPullSingleRepoDomain,
  onCheckSingleRepo,
  onRequestDeleteRepo,
}: RepositoryRowProps) {
  const { rowOrg, rowRepoName, slug } = resolveRepositoryIdentity(repo, selectedOrgFilter);
  const githubUrl = buildGitHubRepoUrl(slug);
  const domainHref = buildDomainHref(repo.domain);
  const rowKey = `${rowOrg}/${rowRepoName}`;
  const isPullingRow = pullingRepoKey === rowKey;
  const isCheckingRow = checkingRepoKey === rowKey;
  const isDeleted = isConfirmedDeleted(repo.existenceStatus);
  const isFlagged = isConfirmedFlagged(repo.existenceStatus);

  return (
    <tr
      className={`group transition-colors ${
        isDeleted
          ? 'bg-red-50/40 dark:bg-red-950/15 hover:bg-red-50/75 dark:hover:bg-red-950/25'
          : isFlagged
            ? 'bg-orange-50/45 dark:bg-orange-950/15 hover:bg-orange-50/75 dark:hover:bg-orange-950/25'
            : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
      }`}
    >
      <td className="py-3.5 pl-5 pr-4">
        <div className="flex flex-col min-w-0">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            title={`Mở ${githubUrl} trên GitHub`}
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors w-fit"
          >
            <span>{rowRepoName || slug}</span>
            <ExternalLink className="h-3 w-3 text-slate-400 opacity-70 group-hover:opacity-100 shrink-0" />
          </a>
          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="font-mono">{rowOrg || '—'}</span>
            {repo.id !== undefined && (
              <span className="font-mono text-slate-400 dark:text-slate-500">#{repo.id}</span>
            )}
          </div>
        </div>
      </td>

      <td className="py-3.5 px-4">
        <div className="flex flex-col items-start gap-0.5">
          <ExistenceStatusBadge
            status={repo.existenceStatus}
            checkedAt={repo.existenceCheckedAt}
            message={repo.existenceMessage}
            compact
          />
          {repo.existenceCheckedAt && (
            <span className="font-mono text-[10px] tabular-nums text-slate-400 dark:text-slate-500">
              {formatShortDate(repo.existenceCheckedAt)}
            </span>
          )}
        </div>
      </td>

      <td className="py-3.5 px-4">
        {domainHref ? (
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
            <a
              href={domainHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-blue-600 dark:text-blue-400 hover:underline break-all"
            >
              <span>{repo.domain}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/35 px-2.5 py-0.5 text-[11px] font-medium text-amber-800 dark:text-amber-300">
            <Globe className="h-3 w-3" />
            Chưa gắn domain
          </span>
        )}
      </td>

      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
        {formatShortDate(repo.createdAt)}
      </td>

      <td className="py-3.5 pl-4 pr-5 text-right whitespace-nowrap">
        <div className="inline-flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onCheckSingleRepo(rowOrg, rowRepoName)}
            disabled={checkingBatch || Boolean(checkingRepoKey) || !rowRepoName}
            title="Kiểm tra trạng thái tồn tại trên GitHub"
            aria-label={`Kiểm tra tồn tại cho ${slug}`}
            className="cursor-pointer inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 disabled:opacity-50 transition-colors"
          >
            {isCheckingRow ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() =>
              onOpenDefaultConfig({
                org: rowOrg,
                repoName: rowRepoName,
                currentDomain: repo.domain,
              })
            }
            disabled={!rowRepoName}
            title="Cấu hình 404.html, CNAME và bật GitHub Pages"
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition-colors disabled:opacity-50 ${
              domainHref
                ? 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            }`}
          >
            <Settings2 className="h-3 w-3" />
            {domainHref ? 'Cấu hình' : 'Gắn domain'}
          </button>

          <button
            type="button"
            onClick={() => onPullSingleRepoDomain(rowOrg, rowRepoName)}
            disabled={isPullingRow || !rowRepoName}
            title="Đồng bộ domain từ GitHub"
            aria-label={`Đồng bộ domain cho ${slug}`}
            className="cursor-pointer inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            {isPullingRow ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CloudDownload className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onCopyText(slug)}
            title={`Sao chép ${slug}`}
            aria-label={`Sao chép ${slug}`}
            className="cursor-pointer inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {copiedKey === slug ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onRequestDeleteRepo(repo)}
            disabled={!rowRepoName}
            title={`Xoá repository ${slug} khỏi hệ thống`}
            aria-label={`Xoá repository ${slug}`}
            className={`cursor-pointer inline-flex items-center justify-center rounded-lg p-1.5 transition-colors disabled:opacity-50 ${
              isDeleted || isFlagged
                ? 'bg-red-600 hover:bg-red-700 text-white'
                : 'border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40'
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </td>
    </tr>
  );
}
