import { OrgAccessRow } from './OrgAccessRow';
import type { NormalizedOrgTarget, OrgResultsMap } from './types';

interface OrgAccessTableProps {
  totalOrgCount: number;
  visibleOrgs: NormalizedOrgTarget[];
  orgResults: OrgResultsMap;
  checkingOrgKey: string | null;
  grantingOrgKey: string | null;
  leavingOrgKey: string | null;
  isRunning: boolean;
  onCheckOrg: (orgSlug: string) => void;
  onGrantOrg: (orgSlug: string) => void;
  onLeaveOrg: (orgSlug: string) => void;
}

export function OrgAccessTable({
  totalOrgCount,
  visibleOrgs,
  orgResults,
  checkingOrgKey,
  grantingOrgKey,
  leavingOrgKey,
  isRunning,
  onCheckOrg,
  onGrantOrg,
  onLeaveOrg,
}: OrgAccessTableProps) {
  if (visibleOrgs.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
        {totalOrgCount === 0
          ? 'Chưa có organization nào trong hệ thống.'
          : 'Không có organization nào khớp bộ lọc.'}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400">
            <th className="py-2.5 pl-4 pr-3 font-medium">Organization</th>
            <th className="py-2.5 px-3 font-medium whitespace-nowrap">Kết quả</th>
            <th className="py-2.5 px-3 font-medium whitespace-nowrap">Role / State</th>
            <th className="py-2.5 px-3 font-medium">Chi tiết lỗi</th>
            <th className="py-2.5 pl-3 pr-4 text-right font-medium whitespace-nowrap">
              Thao tác
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {visibleOrgs.map((item) => {
            const key = item.org.toLowerCase();
            return (
              <OrgAccessRow
                key={item.org}
                item={item}
                result={orgResults[key]}
                isRowChecking={checkingOrgKey === key}
                isRowGranting={grantingOrgKey === key}
                isRowLeaving={leavingOrgKey === key}
                isRunning={isRunning}
                onCheckOrg={onCheckOrg}
                onGrantOrg={onGrantOrg}
                onLeaveOrg={onLeaveOrg}
              />
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
