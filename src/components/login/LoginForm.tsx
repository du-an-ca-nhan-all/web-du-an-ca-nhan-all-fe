import { useState } from 'react';
import type { FormEvent } from 'react';
import { ChevronDown, ChevronUp, Eye, EyeOff, Loader2 } from 'lucide-react';
import type { ApiServerConfig } from '../../types/api';
import { ServerConfigControl } from '../ServerConfigControl';

interface LoginFormProps {
  usernameOrEmail: string;
  onUsernameOrEmailChange: (value: string) => void;
  password: string;
  onPasswordChange: (value: string) => void;
  serviceCode: string;
  onServiceCodeChange: (value: string) => void;
  localServerConfig: ApiServerConfig;
  onServerChange: (next: ApiServerConfig) => void;
  submitting: boolean;
  onSubmit: (event: FormEvent) => void;
}

export function LoginForm({
  usernameOrEmail,
  onUsernameOrEmailChange,
  password,
  onPasswordChange,
  serviceCode,
  onServiceCodeChange,
  localServerConfig,
  onServerChange,
  submitting,
  onSubmit,
}: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <label
          htmlFor="login-identifier"
          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          Tên đăng nhập hoặc Email
        </label>
        <input
          id="login-identifier"
          type="text"
          autoComplete="username"
          required
          value={usernameOrEmail}
          onChange={(e) => onUsernameOrEmailChange(e.target.value)}
          placeholder="superadmin hoặc admin@example.com"
          className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-colors"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="login-password"
          className="block text-xs font-medium text-slate-700 dark:text-slate-300"
        >
          Mật khẩu
        </label>
        <div className="relative">
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            placeholder="Nhập mật khẩu tài khoản"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] pl-3.5 pr-10 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-colors"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <div>
        <button
          type="button"
          onClick={() => setShowAdvanced((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          {showAdvanced ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
          Tùy chọn serviceCode khi tạo token
        </button>
        {showAdvanced && (
          <div className="mt-2.5 space-y-1.5">
            <label
              htmlFor="login-service-code"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Mã dịch vụ (không bắt buộc)
            </label>
            <input
              id="login-service-code"
              type="text"
              value={serviceCode}
              onChange={(e) => onServiceCodeChange(e.target.value)}
              placeholder="Ví dụ: VIDEOS_MANAGE"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3.5 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-colors"
            />
          </div>
        )}
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800 pt-5">
        <ServerConfigControl value={localServerConfig} onChange={onServerChange} compact />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F172A]"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting ? 'Đang xác thực quyền Super Admin...' : 'Đăng nhập vào trang quản trị'}
      </button>
    </form>
  );
}
