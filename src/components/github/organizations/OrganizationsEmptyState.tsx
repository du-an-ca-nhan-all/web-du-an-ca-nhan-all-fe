import { Building2 } from 'lucide-react';

interface OrganizationsEmptyStateProps {
  hasOrganizations: boolean;
}

export function OrganizationsEmptyState({ hasOrganizations }: OrganizationsEmptyStateProps) {
  return (
    <div className="px-6 py-14 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400">
        <Building2 className="h-5 w-5" />
      </div>
      <p className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
        {hasOrganizations
          ? 'Không có Organization nào khớp từ khóa'
          : 'Chưa có Organization nào được liên kết'}
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {hasOrganizations
          ? 'Thử xóa từ khóa tìm kiếm.'
          : 'Vào tab Tokens và nhấn "Import Org" để đồng bộ các GitHub Organization vào hệ thống.'}
      </p>
    </div>
  );
}
