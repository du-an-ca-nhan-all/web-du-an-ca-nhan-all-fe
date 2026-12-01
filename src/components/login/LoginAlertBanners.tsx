import { AlertTriangle, ShieldAlert } from 'lucide-react';

export interface LoginErrorState {
  kind: 'access_denied' | 'error';
  message: string;
}

interface LoginAlertBannersProps {
  sessionNotice: string | null;
  errorState: LoginErrorState | null;
}

export function LoginAlertBanners({ sessionNotice, errorState }: LoginAlertBannersProps) {
  return (
    <>
      {sessionNotice && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-3.5 py-3 text-xs text-amber-900 dark:text-amber-300"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{sessionNotice}</span>
        </div>
      )}

      {errorState && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/80 dark:bg-red-950/40 px-3.5 py-3 text-xs text-red-900 dark:text-red-300"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="space-y-0.5">
            <p className="font-semibold">
              {errorState.kind === 'access_denied'
                ? 'Từ chối quyền truy cập'
                : 'Đăng nhập thất bại'}
            </p>
            <p className="leading-relaxed">{errorState.message}</p>
          </div>
        </div>
      )}
    </>
  );
}
