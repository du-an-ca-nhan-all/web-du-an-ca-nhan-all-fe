import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import {
  THEME_COOKIE_KEY,
  setBrowserCookie,
  type ThemeMode,
} from '../utils/ssrState';

type Theme = ThemeMode;

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const STORAGE_KEY = 'sac_theme';

export function ThemeProvider({
  initialTheme = 'light',
  hasExplicitTheme = false,
  children,
}: {
  initialTheme?: Theme;
  hasExplicitTheme?: boolean;
  children: ReactNode;
}) {
  const [theme, setThemeState] = useState<Theme>(initialTheme);

  // After hydration, sync legacy localStorage / OS preference if SSR had no explicit theme cookie yet
  useEffect(() => {
    if (hasExplicitTheme) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        setThemeState(saved);
        return;
      }
      if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        setThemeState('dark');
      }
    } catch (err) {
      console.warn('[Theme] Failed to read theme preference from storage:', err);
    }
  }, [hasExplicitTheme]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (err) {
      console.warn('[Theme] Failed to persist theme preference:', err);
    }
    setBrowserCookie(THEME_COOKIE_KEY, theme, 60 * 60 * 24 * 365);
  }, [theme]);

  const setTheme = (next: Theme) => setThemeState(next);
  const toggleTheme = () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
