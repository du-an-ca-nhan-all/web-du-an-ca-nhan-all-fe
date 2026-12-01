import { AdminShell } from './components/AdminShell';
import { LoginView } from './components/LoginView';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { RouterProvider } from './utils/router';
import type { SsrBootstrapState } from './utils/ssrState';

export interface AppProps {
  initialState?: Partial<SsrBootstrapState>;
}

function PortalRouter() {
  const { session } = useAuth();

  // Strict Super Admin access enforcement at the application root
  if (!session || session.account.isSuperAdmin !== true) {
    return <LoginView />;
  }

  return <AdminShell />;
}

export default function App({ initialState }: AppProps) {
  return (
    <RouterProvider initialUrl={initialState?.url}>
      <ThemeProvider
        initialTheme={initialState?.theme}
        hasExplicitTheme={initialState?.hasExplicitTheme}
      >
        <ToastProvider>
          <AuthProvider
            initialSession={initialState?.session}
            initialServerConfig={initialState?.serverConfig}
          >
            <PortalRouter />
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </RouterProvider>
  );
}
