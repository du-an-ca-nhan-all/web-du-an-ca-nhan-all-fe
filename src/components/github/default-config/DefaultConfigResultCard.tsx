import { CheckCircle2, ExternalLink } from 'lucide-react';
import type { GitHubRepoDefaultConfigResponse } from '../../../api';
import { buildDomainHref } from '../../../utils/github';

interface DefaultConfigResultCardProps {
  result: GitHubRepoDefaultConfigResponse;
}

export function DefaultConfigResultCard({ result }: DefaultConfigResultCardProps) {
  const safeDomainHref = buildDomainHref(result.domainUrl);

  return (
    <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/25 p-4 space-y-3 text-xs">
      <div className="flex items-start gap-2 text-emerald-800 dark:text-emerald-300">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
        <span className="font-semibold">
          {result.message || 'Cấu hình mặc định thành công'}
        </span>
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-emerald-200/70 dark:border-emerald-900/50 pt-3">
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Nhánh (branch)</dt>
          <dd className="font-mono font-semibold text-slate-900 dark:text-slate-100">
            {result.branch || '—'}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">Trang 404.html</dt>
          <dd className="font-medium text-slate-900 dark:text-slate-100">
            {result.page404Ready ? 'Đã sẵn sàng' : 'Chưa bật'}
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">File CNAME</dt>
          <dd className="font-mono text-slate-900 dark:text-slate-100 break-all">
            {result.cname || '—'} ({result.cnameConfigured ? 'OK' : 'Chưa'})
          </dd>
        </div>
        <div>
          <dt className="text-slate-500 dark:text-slate-400">GitHub Pages</dt>
          <dd className="font-medium text-slate-900 dark:text-slate-100">
            {result.githubPagesConfigured ? 'Đã cấu hình' : 'Chưa cấu hình'}
          </dd>
        </div>
        {result.domainUrl && (
          <div className="col-span-2 pt-1">
            <dt className="text-slate-500 dark:text-slate-400">Domain URL</dt>
            <dd className="mt-0.5">
              {safeDomainHref ? (
                <a
                  href={safeDomainHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-mono text-blue-600 dark:text-blue-400 hover:underline break-all"
                >
                  <span>{result.domainUrl}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              ) : (
                <span className="font-mono text-slate-900 dark:text-slate-100 break-all">
                  {result.domainUrl}
                </span>
              )}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}
