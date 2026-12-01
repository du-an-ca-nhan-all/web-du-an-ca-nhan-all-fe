import { renderToString } from 'react-dom/server';
import App from './App';
import { ADMIN_MODULES } from './config/modules';
import { parseAppRoute } from './utils/router';
import type { SsrBootstrapState } from './utils/ssrState';

export interface SsrRenderResult {
  html: string;
  title: string;
  isDark: boolean;
  state: SsrBootstrapState;
}

const DEFAULT_TITLE = 'Super Admin Console — Quản trị Tài khoản & Phân quyền';

export function render(state: SsrBootstrapState): SsrRenderResult {
  const isAuthenticated = Boolean(state.session && state.session.account.isSuperAdmin === true);

  let title = DEFAULT_TITLE;
  if (isAuthenticated) {
    const parsedRoute = parseAppRoute(state.url);
    const activeMod = ADMIN_MODULES.find((m) => m.id === parsedRoute.moduleId) ?? ADMIN_MODULES[0];
    if (activeMod) {
      title = `${activeMod.label} — Super Admin Console`;
    }
  }

  const html = renderToString(<App initialState={state} />);

  return {
    html,
    title,
    isDark: state.theme === 'dark',
    state,
  };
}
