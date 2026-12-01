import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import type { GitHubTokenRepoAccessCheckResponse } from '../../../api';
import type { NormalizedRepoTarget } from './types';
import { buildGitHubRepoUrl } from './utils';

interface RepoAccessRowProps {
  item: NormalizedRepoTarget;
  result?: GitHubTokenRepoAccessCheckResponse;
  isRowChecking: boolean;
  isRunning: boolean;
  onCheckRepo: (target: NormalizedRepoTarget) => void;
}

export function RepoAccessRow({
  item,
  result,
  isRowChecking,
  isRunning,
  onCheckRepo,
}: RepoAccessRowProps) {
  return (
    <tr
      className={`transition-colors ${
        isRowChecking
          ? 'bg-blue-50/50 dark:bg-blue-950/20'
          : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/35'
      }`}
    >
      <td className="py-2.5 pl-4 pr-3 font-mono font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
        <a
          href={buildGitHubRepoUrl(item.fullRepository)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400"
        >
          {item.fullRepository}
          <ExternalLink className="h-3 w-3 text-slate-400" />
        </a>
      </td>
      <td className="py-2.5 px-2.5 text-center">
        {isRowChecking ? (
          <Loader2 className="mx-auto h-3.5 w-3.5 animate-spin text-blue-600" />
        ) : !result ? (
          <span className="text-slate-300 dark:text-slate-600">—</span>
        ) : result.accessible ? (
          <CheckCircle2 className="mx-auto h-4 w-4 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <XCircle className="mx-auto h-4 w-4 text-red-500 dark:text-red-400" />
        )}
      </td>
      <td className="py-2.5 px-2.5 text-center">
        {isRowChecking ? (
          <span className="text-slate-300 dark:text-slate-600">…</span>
        ) : !result ? (
          <span className="text-slate-300 dark:text-slate-600">—</span>
        ) : result.canPush ? (
          <CheckCircle2 className="mx-auto h-4 w-4 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <XCircle className="mx-auto h-4 w-4 text-red-500 dark:text-red-400" />
        )}
      </td>
      <td className="py-2.5 px-2.5 text-center">
        {!result ? (
          <span className="text-slate-300 dark:text-slate-600">—</span>
        ) : result.canAdmin ? (
          <CheckCircle2 className="mx-auto h-4 w-4 text-indigo-600 dark:text-indigo-400" />
        ) : (
          <span className="text-slate-300 dark:text-slate-600">—</span>
        )}
      </td>
      <td className="py-2.5 px-3 text-red-600 dark:text-red-400">
        {result?.error || '—'}
      </td>
      <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
        <button
          type="button"
          disabled={isRunning}
          onClick={() => onCheckRepo(item)}
          className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          {isRowChecking ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <RefreshCw className="h-3 w-3" />
          )}
          {result ? 'Kiểm tra lại' : 'Kiểm tra'}
        </button>
      </td>
    </tr>
  );
}
