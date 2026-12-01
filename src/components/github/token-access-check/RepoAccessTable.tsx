import { RepoAccessRow } from './RepoAccessRow';
import type { NormalizedRepoTarget, RepoResultsMap } from './types';

interface RepoAccessTableProps {
  scopedRepoCount: number;
  visibleRepos: NormalizedRepoTarget[];
  repoResults: RepoResultsMap;
  checkingRepoKey: string | null;
  isRunning: boolean;
  onCheckRepo: (target: NormalizedRepoTarget) => void;
}

export function RepoAccessTable({
  scopedRepoCount,
  visibleRepos,
  repoResults,
  checkingRepoKey,
  isRunning,
  onCheckRepo,
}: RepoAccessTableProps) {
  if (visibleRepos.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
        {scopedRepoCount === 0
          ? 'Không có repository nào trong phạm vi này.'
          : 'Không có repository nào khớp bộ lọc.'}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400">
            <th className="py-2.5 pl-4 pr-3 font-medium">Repository</th>
            <th className="py-2.5 px-2.5 font-medium text-center whitespace-nowrap">Đọc</th>
            <th className="py-2.5 px-2.5 font-medium text-center whitespace-nowrap">
              Ghi (Push)
            </th>
            <th className="py-2.5 px-2.5 font-medium text-center whitespace-nowrap">
              Admin
            </th>
            <th className="py-2.5 px-3 font-medium">Chi tiết lỗi</th>
            <th className="py-2.5 pl-3 pr-4 text-right font-medium whitespace-nowrap">
              Thao tác
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {visibleRepos.map((item) => (
            <RepoAccessRow
              key={item.key}
              item={item}
              result={repoResults[item.key]}
              isRowChecking={checkingRepoKey === item.key}
              isRunning={isRunning}
              onCheckRepo={onCheckRepo}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
