import { AlertTriangle } from 'lucide-react';
import type { DeleteConfirmTarget } from './DeleteConfirmModal';

const MAX_PREVIEW_ITEMS = 12;

interface DeleteConfirmBodyProps {
  target: DeleteConfirmTarget;
  isElevatedWarning: boolean;
}

export function DeleteConfirmBody({
  target,
  isElevatedWarning,
}: DeleteConfirmBodyProps) {
  return (
    <div className="space-y-3 px-5 py-4 text-xs text-slate-600 dark:text-slate-300">
      {isElevatedWarning && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-3 text-amber-900 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1">
            <p className="font-semibold">
              Cảnh báo: Tài nguyên này CHƯA được xác nhận đã bị xoá hoặc bị gắn cờ trên GitHub.
            </p>
            <p className="text-[11px] leading-relaxed">
              Hãy kiểm tra kỹ trước khi xoá. Thao tác này chỉ gỡ dữ liệu khỏi hệ thống quản lý nội bộ và không xoá tài nguyên trên GitHub.
            </p>
          </div>
        </div>
      )}

      {target.kind === 'org' && (
        <div className="space-y-2">
          <p>
            Khi xoá Organization{' '}
            <strong className="font-mono text-slate-900 dark:text-slate-100">
              {target.org}
            </strong>
            , hệ thống sẽ tự động xoá đồng bộ:
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              Organization <strong className="font-mono">{target.org}</strong>
            </li>
            <li>
              Toàn bộ{' '}
              <strong className="font-mono text-red-600 dark:text-red-400">
                {target.repoCount} repository con
              </strong>{' '}
              thuộc Organization này
            </li>
            <li>Các bản ghi chờ triển khai tên miền (pending domain deploys) liên quan</li>
          </ul>
        </div>
      )}

      {target.kind === 'repo' && (
        <p>
          Hệ thống sẽ xoá duy nhất repository{' '}
          <strong className="font-mono text-slate-900 dark:text-slate-100">
            {target.org}/{target.repoName}
          </strong>{' '}
          cùng các bản ghi chờ triển khai tên miền liên quan. Organization cha{' '}
          <strong className="font-mono">{target.org}</strong> và các repository khác sẽ được giữ nguyên.
        </p>
      )}

      {target.kind === 'bulk-orgs' && (
        <div className="space-y-2">
          <p>
            Sẽ xoá{' '}
            <strong className="font-mono text-red-600 dark:text-red-400">
              {target.orgs.length} Organization
            </strong>{' '}
            {target.targetStatus === 'FLAGGED' ? 'đang bị gắn cờ' : 'đã xác nhận bị xoá'} cùng tổng cộng{' '}
            <strong className="font-mono text-red-600 dark:text-red-400">
              {target.totalReposCount} repository con
            </strong>{' '}
            và các bản ghi chờ triển khai liên quan:
          </p>
          <div className="max-h-36 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] p-2.5 font-mono text-[11px] space-y-1">
            {target.orgs.slice(0, MAX_PREVIEW_ITEMS).map((item) => (
              <div key={item.org} className="flex items-center justify-between gap-2">
                <span className="truncate text-slate-800 dark:text-slate-200">{item.org}</span>
                <span className="shrink-0 text-slate-500">{item.repoCount} repo</span>
              </div>
            ))}
            {target.orgs.length > MAX_PREVIEW_ITEMS && (
              <p className="pt-1 text-slate-400">
                ... và {target.orgs.length - MAX_PREVIEW_ITEMS} organization khác
              </p>
            )}
          </div>
        </div>
      )}

      {target.kind === 'bulk-repos' && (
        <div className="space-y-2">
          <p>
            Sẽ xoá{' '}
            <strong className="font-mono text-red-600 dark:text-red-400">
              {target.repos.length} repository
            </strong>{' '}
            {target.targetStatus === 'FLAGGED' ? 'đang bị gắn cờ' : 'đã xác nhận bị xoá'} ({target.scopeLabel}). Organization cha và các repository còn tồn tại sẽ được giữ nguyên:
          </p>
          <div className="max-h-36 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] p-2.5 font-mono text-[11px] space-y-1">
            {target.repos.slice(0, MAX_PREVIEW_ITEMS).map((item, idx) => (
              <div
                key={item.id ?? `${item.fullRepository}-${idx}`}
                className="truncate text-slate-800 dark:text-slate-200"
              >
                {item.fullRepository}
              </div>
            ))}
            {target.repos.length > MAX_PREVIEW_ITEMS && (
              <p className="pt-1 text-slate-400">
                ... và {target.repos.length - MAX_PREVIEW_ITEMS} repository khác
              </p>
            )}
          </div>
        </div>
      )}

      <p className="text-[11px] text-slate-400 dark:text-slate-500">
        Lưu ý: Chỉ xoá dữ liệu quản lý nội bộ trong hệ thống, không gửi lệnh xoá lên GitHub và không sửa đổi dữ liệu danh mục video lịch sử.
      </p>
    </div>
  );
}
