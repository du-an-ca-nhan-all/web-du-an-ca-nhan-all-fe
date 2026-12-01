import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { ApiClientError } from '../services/accountApi';
import type { ApiServerConfig } from '../types/api';
import { LoginAlertBanners, type LoginErrorState } from './login/LoginAlertBanners';
import { LoginForm } from './login/LoginForm';
import { LoginHeader } from './login/LoginHeader';
import { LoginScopePanel } from './login/LoginScopePanel';

export function LoginView() {
  const { serverConfig, sessionNotice, clearSessionNotice, login, updateServerConfig } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [localServerConfig, setLocalServerConfig] = useState<ApiServerConfig>(serverConfig);
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [serviceCode, setServiceCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<LoginErrorState | null>(null);

  const handleServerChange = (next: ApiServerConfig) => {
    setLocalServerConfig(next);
    updateServerConfig(next);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorState(null);
    clearSessionNotice();

    if (!usernameOrEmail.trim() || !password) {
      setErrorState({
        kind: 'error',
        message: 'Vui lòng nhập đầy đủ tên đăng nhập/email và mật khẩu.',
      });
      return;
    }

    setSubmitting(true);
    try {
      await login(
        {
          usernameOrEmail: usernameOrEmail.trim(),
          password,
          serviceCode: serviceCode.trim() || undefined,
        },
        localServerConfig
      );
    } catch (err) {
      if (err instanceof ApiClientError && err.code === 'NOT_SUPER_ADMIN') {
        setErrorState({
          kind: 'access_denied',
          message: err.message,
        });
      } else if (err instanceof ApiClientError) {
        setErrorState({
          kind: 'error',
          message: err.message,
        });
      } else {
        setErrorState({
          kind: 'error',
          message: 'Đã xảy ra lỗi không xác định khi đăng nhập. Vui lòng thử lại.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090D16] text-slate-900 dark:text-slate-100 flex flex-col">
      <LoginHeader theme={theme} onToggleTheme={toggleTheme} />

      <main className="flex-1 flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left column: clear operational scope & Super Admin policy */}
          <LoginScopePanel />

          {/* Right column: single-elevation flat login surface */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-6 sm:p-8">
              <div className="mb-6">
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                  Đăng nhập quản trị viên
                </h2>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Xác thực qua endpoint <span className="font-mono">POST /v1/account/login</span>
                </p>
              </div>

              <LoginAlertBanners sessionNotice={sessionNotice} errorState={errorState} />

              <LoginForm
                usernameOrEmail={usernameOrEmail}
                onUsernameOrEmailChange={setUsernameOrEmail}
                password={password}
                onPasswordChange={setPassword}
                serviceCode={serviceCode}
                onServiceCodeChange={setServiceCode}
                localServerConfig={localServerConfig}
                onServerChange={handleServerChange}
                submitting={submitting}
                onSubmit={handleSubmit}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
