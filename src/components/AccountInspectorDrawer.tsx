import { AlertCircle, RefreshCw, X } from 'lucide-react';
import type { AccountResponse, ServiceRolesCatalogResponse } from '../types/api';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { AccountProfileCard } from './accounts/inspector/AccountProfileCard';
import { AccountRolesSection } from './accounts/inspector/AccountRolesSection';
import { AssignRoleForm } from './accounts/inspector/AssignRoleForm';
import { useAccountInspector } from './accounts/inspector/useAccountInspector';

interface AccountInspectorDrawerProps {
  account: AccountResponse | null;
  catalog: ServiceRolesCatalogResponse | null;
  knownServices: string[];
  onClose: () => void;
  onAccountUpdated: (updated: AccountResponse) => void;
  onAuthFailure: (message: string) => void;
}

export function AccountInspectorDrawer({
  account,
  catalog,
  knownServices,
  onClose,
  onAccountUpdated,
  onAuthFailure,
}: AccountInspectorDrawerProps) {
  useEscapeKey(Boolean(account), onClose);

  const inspector = useAccountInspector({
    account,
    catalog,
    knownServices,
    onAccountUpdated,
    onAuthFailure,
  });

  if (!account || !inspector.detail) return null;
  const { detail } = inspector;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-950/40 dark:bg-black/60"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-account-title"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-xl flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div className="min-w-0">
            <h2
              id="drawer-account-title"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              {detail.username}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              ID #{detail.id}
              {detail.fullName ? ` · ${detail.fullName}` : ''}
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={inspector.handleManualRefresh}
              disabled={inspector.refreshing}
              title="Tải lại từ GET /v1/account/{id}"
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`h-4 w-4 ${inspector.refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng chi tiết tài khoản"
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-7">
          {inspector.fetchError && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{inspector.fetchError}</span>
            </div>
          )}

          <AccountProfileCard detail={detail} />

          <AccountRolesSection
            isSuperAdmin={detail.isSuperAdmin}
            roleEntries={inspector.roleEntries}
            confirmRemoveService={inspector.confirmRemoveService}
            removingService={inspector.removingService}
            onEditRole={inspector.handleEditRole}
            onRequestRemove={inspector.setConfirmRemoveService}
            onCancelRemove={() => inspector.setConfirmRemoveService(null)}
            onConfirmRemove={inspector.handleRemoveRole}
          />

          <AssignRoleForm
            accountId={detail.id}
            serviceOptions={inspector.serviceOptions}
            roleOptionsForService={inspector.roleOptionsForService}
            useCustomService={inspector.useCustomService}
            selectedService={inspector.selectedService}
            customService={inspector.customService}
            useCustomRole={inspector.useCustomRole}
            selectedRole={inspector.selectedRole}
            customRole={inspector.customRole}
            assigning={inspector.assigning}
            assignError={inspector.assignError}
            onToggleCustomService={() => inspector.setUseCustomService((prev) => !prev)}
            onSelectedServiceChange={inspector.setSelectedService}
            onCustomServiceChange={inspector.setCustomService}
            onToggleCustomRole={() => inspector.setUseCustomRole((prev) => !prev)}
            onSelectedRoleChange={inspector.setSelectedRole}
            onCustomRoleChange={inspector.setCustomRole}
            onSubmit={inspector.handleAssignSubmit}
          />
        </div>
      </aside>
    </div>
  );
}
