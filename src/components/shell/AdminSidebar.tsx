import { LogOut, Moon, Sun, X } from 'lucide-react';
import {
  ADMIN_MODULES,
  MODULE_GROUPS,
  type AdminModuleId,
  type ModuleGroupId,
} from '../../config/modules';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import type { ApiServerConfig } from '../../types/api';
import { buildAppUrl, isModifiedLinkEvent } from '../../utils/router';
import type { ThemeMode } from '../../context/ThemeContext';

interface AdminSidebarProps {
  activeModuleId: AdminModuleId;
  mobileMenuOpen: boolean;
  username?: string;
  serverPreset: ApiServerConfig['preset'];
  theme: ThemeMode;
  onSelectModule: (moduleId: AdminModuleId) => void;
  onCloseMobileMenu: () => void;
  onToggleTheme: () => void;
  onLogout: () => void;
}

const GROUP_ORDER: ModuleGroupId[] = ['core', 'ecosystem'];

function formatPresetLabel(preset: ApiServerConfig['preset']): string {
  if (preset === 'staging') return 'Staging';
  if (preset === 'local') return 'Local';
  return 'Custom';
}

export function AdminSidebar({
  activeModuleId,
  mobileMenuOpen,
  username,
  serverPreset,
  theme,
  onSelectModule,
  onCloseMobileMenu,
  onToggleTheme,
  onLogout,
}: AdminSidebarProps) {
  useEscapeKey(mobileMenuOpen, onCloseMobileMenu);

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Sidebar Brand Zone — single clean wordmark */}
      <div className="flex h-14 items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5">
        <span className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap shrink-0">
          Super Admin Console
        </span>
        <button
          type="button"
          onClick={onCloseMobileMenu}
          aria-label="Đóng thanh điều hướng"
          className="lg:hidden rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Grouped Modular Navigation */}
      <nav
        aria-label="Điều hướng phân hệ quản trị"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-6"
      >
        {GROUP_ORDER.map((groupId) => {
          const items = ADMIN_MODULES.filter((mod) => mod.group === groupId);
          return (
            <div key={groupId} className="space-y-1">
              <p className="px-2.5 pb-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                {MODULE_GROUPS[groupId].title}
              </p>
              {items.map((mod) => {
                const Icon = mod.icon;
                const active = mod.id === activeModuleId;
                const href = buildAppUrl({ moduleId: mod.id });
                return (
                  <a
                    key={mod.id}
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    onClick={(e) => {
                      if (isModifiedLinkEvent(e)) return;
                      e.preventDefault();
                      onSelectModule(mod.id);
                      onCloseMobileMenu();
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{mod.label}</span>
                    </span>
                    {mod.status === 'planned' && (
                      <span className="text-[11px] font-normal text-slate-400 dark:text-slate-500 shrink-0">
                        Sắp tới
                      </span>
                    )}
                  </a>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Sidebar Footer: Account Identity + Theme Toggle + Logout */}
      <div className="border-t border-slate-200 dark:border-slate-800 p-3 space-y-2.5">
        <div className="px-2 py-1">
          <p className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
            {username}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
            Super Admin · {formatPresetLabel(serverPreset)}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-3.5 w-3.5" />
                Sáng
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                Tối
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:hover:border-red-900/60 dark:hover:bg-red-950/35 dark:hover:text-red-400 transition-colors whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            Thoát
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block w-[252px] shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden bg-slate-950/45 dark:bg-black/65"
          onClick={onCloseMobileMenu}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-[264px] max-w-[85vw] h-full border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl"
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
