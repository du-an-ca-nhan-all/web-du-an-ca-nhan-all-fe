import { Moon, Sun } from 'lucide-react';
import type { ThemeMode } from '../../context/ThemeContext';

interface LoginHeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function LoginHeader({ theme, onToggleTheme }: LoginHeaderProps) {
  return (
    <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-6">
        <span className="font-display text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
          Super Admin Console
        </span>
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="h-3.5 w-3.5" />
              Giao diện Sáng
            </>
          ) : (
            <>
              <Moon className="h-3.5 w-3.5" />
              Giao diện Tối
            </>
          )}
        </button>
      </div>
    </header>
  );
}
