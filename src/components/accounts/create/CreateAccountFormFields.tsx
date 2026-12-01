import { AlertCircle, Check, Copy, Eye, EyeOff, KeyRound } from 'lucide-react';

interface CreateAccountFormFieldsProps {
  username: string;
  password: string;
  fullName: string;
  email: string;
  serviceCode: string;
  knownServices: string[];
  showPassword: boolean;
  copiedPassword: boolean;
  error: string | null;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onFullNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onServiceCodeChange: (value: string) => void;
  onToggleShowPassword: () => void;
  onGeneratePassword: () => void;
  onCopyPassword: () => void;
}

export function CreateAccountFormFields({
  username,
  password,
  fullName,
  email,
  serviceCode,
  knownServices,
  showPassword,
  copiedPassword,
  error,
  onUsernameChange,
  onPasswordChange,
  onFullNameChange,
  onEmailChange,
  onServiceCodeChange,
  onToggleShowPassword,
  onGeneratePassword,
  onCopyPassword,
}: CreateAccountFormFieldsProps) {
  return (
    <>
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="reg-username"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Tên đăng nhập <span className="text-red-600">*</span>
          </label>
          <input
            id="reg-username"
            type="text"
            required
            minLength={4}
            maxLength={50}
            value={username}
            onChange={(e) => onUsernameChange(e.target.value)}
            placeholder="nguyen_van_a"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reg-fullname"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Họ và tên
          </label>
          <input
            id="reg-fullname"
            type="text"
            value={fullName}
            onChange={(e) => onFullNameChange(e.target.value)}
            placeholder="Nguyễn Văn A"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="reg-password"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Mật khẩu <span className="text-red-600">*</span>
          </label>
          <div className="flex items-center gap-3">
            {password && (
              <button
                type="button"
                onClick={onCopyPassword}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
              >
                {copiedPassword ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-600" />
                    Đã sao chép
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Sao chép
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onGeneratePassword}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
            >
              <KeyRound className="h-3 w-3" />
              Tạo ngẫu nhiên
            </button>
          </div>
        </div>
        <div className="relative">
          <input
            id="reg-password"
            type={showPassword ? 'text' : 'password'}
            required
            minLength={6}
            maxLength={100}
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            placeholder="Ít nhất 6 ký tự"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] pl-3 pr-9 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
          />
          <button
            type="button"
            onClick={onToggleShowPassword}
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label
            htmlFor="reg-email"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Email (tùy chọn)
          </label>
          <input
            id="reg-email"
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="vana@example.com"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="reg-service"
            className="block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Service khởi tạo (tùy chọn)
          </label>
          <input
            id="reg-service"
            type="text"
            list="register-service-suggestions"
            value={serviceCode}
            onChange={(e) => onServiceCodeChange(e.target.value)}
            placeholder="Mặc định role USER nếu điền"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
          />
          <datalist id="register-service-suggestions">
            {knownServices.map((svc) => (
              <option key={svc} value={svc} />
            ))}
          </datalist>
        </div>
      </div>
    </>
  );
}
