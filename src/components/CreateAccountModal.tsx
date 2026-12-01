import { Loader2, X } from 'lucide-react';
import type { AccountResponse } from '../types/api';
import { CreateAccountFormFields } from './accounts/create/CreateAccountFormFields';
import { useCreateAccountForm } from './accounts/create/useCreateAccountForm';

interface CreateAccountModalProps {
  open: boolean;
  knownServices: string[];
  onClose: () => void;
  onCreated: (account: AccountResponse) => void;
}

export function CreateAccountModal({
  open,
  knownServices,
  onClose,
  onCreated,
}: CreateAccountModalProps) {
  const form = useCreateAccountForm({ open, onClose, onCreated });

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/45 dark:bg-black/65 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-account-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div>
            <h2
              id="create-account-title"
              className="font-display text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Tạo tài khoản mới
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Gọi <span className="font-mono">POST /v1/account/register</span> · Giữ nguyên phiên Super Admin hiện tại
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="rounded-lg border border-slate-200 dark:border-slate-800 p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={form.handleSubmit} className="px-6 py-5 space-y-4">
          <CreateAccountFormFields
            username={form.username}
            password={form.password}
            fullName={form.fullName}
            email={form.email}
            serviceCode={form.serviceCode}
            knownServices={knownServices}
            showPassword={form.showPassword}
            copiedPassword={form.copiedPassword}
            error={form.error}
            onUsernameChange={form.setUsername}
            onPasswordChange={form.setPassword}
            onFullNameChange={form.setFullName}
            onEmailChange={form.setEmail}
            onServiceCodeChange={form.setServiceCode}
            onToggleShowPassword={form.toggleShowPassword}
            onGeneratePassword={form.handleGeneratePassword}
            onCopyPassword={form.handleCopyPassword}
          />

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={form.submitting}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={form.submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2 text-xs font-medium text-white disabled:opacity-60 transition-colors"
            >
              {form.submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {form.submitting ? 'Đang tạo...' : 'Tạo tài khoản'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
