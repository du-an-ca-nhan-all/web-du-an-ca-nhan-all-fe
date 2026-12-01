import { CheckCircle2 } from 'lucide-react';
import type { GitHubImportOrganizationsResponse } from '../../../api';

interface ImportResultSummaryProps {
  result: GitHubImportOrganizationsResponse;
}

export function ImportResultSummary({ result }: ImportResultSummaryProps) {
  return (
    <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/75 dark:bg-emerald-950/30 p-3.5 text-xs space-y-2">
      <div className="flex items-center gap-2 font-medium text-emerald-900 dark:text-emerald-300">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>
          Đã import {result.importedCount ?? 0} organization mới
          {(result.skippedCount ?? 0) > 0
            ? ` · Bỏ qua ${result.skippedCount} đã tồn tại`
            : ''}
          {(result.notAccessibleCount ?? 0) > 0
            ? ` · ${result.notAccessibleCount} không có quyền`
            : ''}
        </span>
      </div>
      {result.imported && result.imported.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {result.imported.map((item) => (
            <span
              key={item.org}
              className="rounded-md bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 font-mono text-[11px] text-emerald-800 dark:text-emerald-200"
            >
              {item.org}
            </span>
          ))}
        </div>
      )}
      {result.notAccessibleOrgs && result.notAccessibleOrgs.length > 0 && (
        <p className="text-[11px] text-amber-800 dark:text-amber-300">
          Không có quyền: {result.notAccessibleOrgs.join(', ')}
        </p>
      )}
    </div>
  );
}
