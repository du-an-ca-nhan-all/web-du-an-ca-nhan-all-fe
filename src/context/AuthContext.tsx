import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { ApiServerConfig, AuthSession, LoginRequest } from '../types/api';
import {
  ApiClientError,
  getDefaultServerConfig,
  loginAccount,
  normalizeBaseUrl,
} from '../services/accountApi';
import {
  SERVER_CONFIG_COOKIE_KEY,
  SESSION_COOKIE_KEY,
  clearBrowserCookie,
  parseStoredServerConfig,
  parseStoredSession,
  setBrowserCookie,
} from '../utils/ssrState';

const SESSION_STORAGE_KEY = 'sac_super_admin_session';
const SERVER_STORAGE_KEY = 'sac_server_config';

interface AuthContextValue {
  session: AuthSession | null;
  serverConfig: ApiServerConfig;
  sessionNotice: string | null;
  clearSessionNotice: () => void;
  updateServerConfig: (next: ApiServerConfig) => void;
  login: (payload: LoginRequest, overrideConfig?: ApiServerConfig) => Promise<AuthSession>;
  logout: (reason?: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadStoredServerConfig(): ApiServerConfig | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SERVER_STORAGE_KEY);
    if (!raw) return null;
    return parseStoredServerConfig(raw);
  } catch (err) {
    console.warn('[Auth] Failed to read server config from storage:', err);
    return null;
  }
}

function loadStoredSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const valid = parseStoredSession(raw);
    if (!valid) {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
    return valid;
  } catch (err) {
    console.warn('[Auth] Failed to read stored session, clearing entry:', err);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (cleanupErr) {
      console.warn('[Auth] Failed to clear invalid stored session:', cleanupErr);
    }
    return null;
  }
}

export function AuthProvider({
  initialSession = null,
  initialServerConfig,
  children,
}: {
  initialSession?: AuthSession | null;
  initialServerConfig?: ApiServerConfig;
  children: ReactNode;
}) {
  const [serverConfig, setServerConfig] = useState<ApiServerConfig>(
    () => initialServerConfig ?? getDefaultServerConfig()
  );
  const [session, setSession] = useState<AuthSession | null>(() => initialSession);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  // Sync legacy localStorage state after hydration and keep SSR cookies aligned
  useEffect(() => {
    const storedConfig = loadStoredServerConfig();
    if (storedConfig) {
      setServerConfig(storedConfig);
      setBrowserCookie(SERVER_CONFIG_COOKIE_KEY, JSON.stringify(storedConfig), 60 * 60 * 24 * 365);
    }

    if (!initialSession) {
      const storedSession = loadStoredSession();
      if (storedSession) {
        setSession(storedSession);
        const remainingSec = Math.max(60, Math.floor((storedSession.expiresAt - Date.now()) / 1000));
        setBrowserCookie(SESSION_COOKIE_KEY, JSON.stringify(storedSession), remainingSec);
      }
    } else {
      try {
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(initialSession));
      } catch (err) {
        console.warn('[Auth] Failed to mirror SSR session into localStorage:', err);
      }
    }
  }, [initialSession]);

  const clearSessionNotice = useCallback(() => setSessionNotice(null), []);

  const logout = useCallback((reason?: string) => {
    setSession(null);
    clearBrowserCookie(SESSION_COOKIE_KEY);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (err) {
      console.warn('[Auth] Failed to remove session from localStorage on logout:', err);
    }
    if (reason) {
      setSessionNotice(reason);
    }
  }, []);

  const updateServerConfig = useCallback(
    (next: ApiServerConfig) => {
      const normalized: ApiServerConfig = {
        ...next,
        baseUrl: normalizeBaseUrl(next.baseUrl),
      };
      const serverChanged =
        session && normalizeBaseUrl(session.serverBaseUrl) !== normalized.baseUrl;

      setServerConfig(normalized);
      setBrowserCookie(SERVER_CONFIG_COOKIE_KEY, JSON.stringify(normalized), 60 * 60 * 24 * 365);
      try {
        localStorage.setItem(SERVER_STORAGE_KEY, JSON.stringify(normalized));
      } catch (err) {
        console.warn('[Auth] Failed to save server config to localStorage:', err);
      }

      if (serverChanged) {
        logout('Đã chuyển máy chủ API. Vui lòng đăng nhập lại trên máy chủ mới.');
      }
    },
    [logout, session]
  );

  const login = useCallback(
    async (payload: LoginRequest, overrideConfig?: ApiServerConfig): Promise<AuthSession> => {
      const activeConfig = overrideConfig
        ? { ...overrideConfig, baseUrl: normalizeBaseUrl(overrideConfig.baseUrl) }
        : serverConfig;

      const authResponse = await loginAccount(activeConfig, payload);

      // Strict Super Admin access gate: reject any account without isSuperAdmin === true
      if (authResponse.account.isSuperAdmin !== true) {
        throw new ApiClientError(
          `Tài khoản "${authResponse.account.username}" không phải Super Admin. Hiện tại cổng quản trị chỉ cho phép tài khoản Super Admin truy cập.`,
          403,
          'NOT_SUPER_ADMIN'
        );
      }

      const expiresIn = authResponse.expiresIn || 86400;
      const nextSession: AuthSession = {
        accessToken: authResponse.accessToken,
        tokenType: authResponse.tokenType || 'Bearer',
        expiresIn,
        expiresAt: Date.now() + expiresIn * 1000,
        currentService: authResponse.currentService ?? null,
        currentRole: authResponse.currentRole ?? 'SUPER_ADMIN',
        account: authResponse.account,
        serverBaseUrl: activeConfig.baseUrl,
      };

      setServerConfig(activeConfig);
      setSession(nextSession);
      setSessionNotice(null);

      setBrowserCookie(SERVER_CONFIG_COOKIE_KEY, JSON.stringify(activeConfig), 60 * 60 * 24 * 365);
      setBrowserCookie(SESSION_COOKIE_KEY, JSON.stringify(nextSession), expiresIn);

      try {
        localStorage.setItem(SERVER_STORAGE_KEY, JSON.stringify(activeConfig));
        localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
      } catch (err) {
        console.warn('[Auth] Failed to persist login session to localStorage:', err);
      }

      return nextSession;
    },
    [serverConfig]
  );

  return (
    <AuthContext.Provider
      value={{
        session,
        serverConfig,
        sessionNotice,
        clearSessionNotice,
        updateServerConfig,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
