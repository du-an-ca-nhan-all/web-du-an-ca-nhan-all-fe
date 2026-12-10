import { useCallback, useEffect, useMemo, useState } from 'react';
import { ADMIN_MODULES, type AdminModuleId } from '../config/modules';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import type { AccountResponse } from '../types/api';
import { buildAppUrl, useAppRoute } from '../utils/router';
import { AccountInspectorDrawer } from './AccountInspectorDrawer';
import { AccountsView } from './AccountsView';
import { ConnectionSettingsView } from './ConnectionSettingsView';
import { CreateAccountModal } from './CreateAccountModal';
import { GitHubUploadView } from './GitHubUploadView';
import { PlannedModuleView } from './PlannedModuleView';
import { PostgresBackupView } from './PostgresBackupView';
import { RolesCatalogView } from './RolesCatalogView';
import { VideosManageView } from './VideosManageView';
import { AdminSidebar } from './shell/AdminSidebar';
import { AdminTopBar } from './shell/AdminTopBar';
import { useAdminCoreData } from './shell/useAdminCoreData';

export function AdminShell() {
  const { session, serverConfig, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { route, navigate } = useAppRoute();

  const activeModuleId: AdminModuleId = route.moduleId;
  const serviceFilter = route.serviceFilter;

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<AccountResponse | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const handleSelectModule = useCallback(
    (moduleId: AdminModuleId) => {
      navigate(buildAppUrl({ moduleId }));
    },
    [navigate]
  );

  const handleServiceFilterChange = useCallback(
    (nextService: string) => {
      navigate(buildAppUrl({ moduleId: 'accounts', serviceFilter: nextService }), {
        replace: true,
      });
    },
    [navigate]
  );

  const handleAuthFailure = useCallback(
    (message: string) => {
      logout(
        message ||
          'Phiên đăng nhập đã hết hạn hoặc không còn quyền Super Admin. Vui lòng đăng nhập lại.'
      );
    },
    [logout]
  );

  const {
    accounts,
    accountsLoading,
    accountsError,
    catalog,
    catalogLoading,
    catalogError,
    knownServices,
    fetchAccounts,
    fetchCatalog,
    upsertAccount,
    addAccountAndRefresh,
    refreshActiveView,
  } = useAdminCoreData({
    session,
    serverConfig,
    onAuthFailure: handleAuthFailure,
  });

  const activeModule = useMemo(
    () => ADMIN_MODULES.find((m) => m.id === activeModuleId) ?? ADMIN_MODULES[0],
    [activeModuleId]
  );

  // Canonicalize initial/fallback URLs (e.g. "/" -> "/accounts", "/github-upload" -> "/github-upload/repositories")
  useEffect(() => {
    if (!route.isCanonical) {
      navigate(buildAppUrl(route), { replace: true });
    }
  }, [route, navigate]);

  // Keep browser document title aligned with active module
  useEffect(() => {
    document.title = `${activeModule.label} — Super Admin Console`;
    return () => {
      document.title = 'Super Admin Console — Quản trị Tài khoản & Phân quyền';
    };
  }, [activeModule.label]);

  const handleAccountUpdated = useCallback(
    (updated: AccountResponse) => {
      upsertAccount(updated);
      setSelectedAccount((prev) => (prev && prev.id === updated.id ? updated : prev));
    },
    [upsertAccount]
  );

  const handleJumpToServiceAccounts = useCallback(
    (serviceCode: string) => {
      navigate(buildAppUrl({ moduleId: 'accounts', serviceFilter: serviceCode }));
    },
    [navigate]
  );

  const handleCloseMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const handleLogout = useCallback(() => {
    logout('Bạn đã đăng xuất khỏi hệ thống.');
  }, [logout]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100 flex">
      <AdminSidebar
        activeModuleId={activeModuleId}
        mobileMenuOpen={mobileMenuOpen}
        username={session?.account.username}
        serverPreset={serverConfig.preset}
        theme={theme}
        onSelectModule={handleSelectModule}
        onCloseMobileMenu={handleCloseMobileMenu}
        onToggleTheme={toggleTheme}
        onLogout={handleLogout}
      />

      {/* Main workspace viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        <AdminTopBar
          activeModuleId={activeModuleId}
          breadcrumb={activeModule.breadcrumb}
          isRefreshing={accountsLoading || catalogLoading}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onRefresh={() => refreshActiveView(activeModuleId)}
          onOpenCreateAccount={() => setCreateModalOpen(true)}
        />

        {/* Page Body */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6">
          <div className="mx-auto max-w-6xl space-y-6">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                {activeModule.label}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                {activeModule.description}
              </p>
            </div>

            {activeModuleId === 'accounts' && (
              <AccountsView
                accounts={accounts}
                loading={accountsLoading}
                error={accountsError}
                knownServices={knownServices}
                serviceFilter={serviceFilter}
                onServiceFilterChange={handleServiceFilterChange}
                onSelectAccount={setSelectedAccount}
                onOpenCreate={() => setCreateModalOpen(true)}
                onRefresh={() => void fetchAccounts()}
              />
            )}

            {activeModuleId === 'roles' && (
              <RolesCatalogView
                catalog={catalog}
                accounts={accounts}
                loading={catalogLoading}
                error={catalogError}
                onRefresh={() => {
                  void fetchCatalog();
                  void fetchAccounts();
                }}
                onJumpToServiceAccounts={handleJumpToServiceAccounts}
              />
            )}

            {activeModuleId === 'github-upload' && (
              <GitHubUploadView onAuthFailure={handleAuthFailure} />
            )}

            {activeModuleId === 'postgres-backup' && (
              <PostgresBackupView onAuthFailure={handleAuthFailure} />
            )}

            {activeModuleId === 'videos-manage' && (
              <VideosManageView onAuthFailure={handleAuthFailure} />
            )}

            {activeModuleId === 'connection-settings' && <ConnectionSettingsView />}

            {activeModule.status === 'planned' && (
              <PlannedModuleView
                moduleDef={activeModule}
                accounts={accounts}
                catalog={catalog}
                onJumpToServiceAccounts={handleJumpToServiceAccounts}
                onReturnToAccounts={() => handleSelectModule('accounts')}
              />
            )}
          </div>
        </main>
      </div>

      {/* Account Inspector & Multi-Service Role Drawer */}
      <AccountInspectorDrawer
        account={selectedAccount}
        catalog={catalog}
        knownServices={knownServices}
        onClose={() => setSelectedAccount(null)}
        onAccountUpdated={handleAccountUpdated}
        onAuthFailure={handleAuthFailure}
      />

      {/* Create New Account Modal */}
      <CreateAccountModal
        open={createModalOpen}
        knownServices={knownServices}
        onClose={() => setCreateModalOpen(false)}
        onCreated={addAccountAndRefresh}
      />
    </div>
  );
}
