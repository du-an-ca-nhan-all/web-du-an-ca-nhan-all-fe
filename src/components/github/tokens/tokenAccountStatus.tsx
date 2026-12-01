import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  X,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import {
  GitHubTokenResponseAccountStatusEnum,
  type GitHubTokenAccountStatusResponse,
} from '../../../api';
import { formatDateTime } from '../../../utils/format';

export type AccountStatusValue = GitHubTokenResponseAccountStatusEnum;
export type AccountStatusFilter = 'ALL' | 'PROBLEMS' | AccountStatusValue;

export interface AccountStatusMeta {
  value: AccountStatusValue;
  label: string;
  badgeClass: string;
  bannerClass: string;
  icon: LucideIcon;
  isProblem: boolean;
}

export const ACCOUNT_STATUS_META: Record<AccountStatusValue, AccountStatusMeta> = {
  [GitHubTokenResponseAccountStatusEnum.ACTIVE]: {
    value: GitHubTokenResponseAccountStatusEnum.ACTIVE,
    label: 'Hoạt động',
    badgeClass:
      'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300',
    bannerClass:
      'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/75 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200',
    icon: CheckCircle2,
    isProblem: false,
  },
  [GitHubTokenResponseAccountStatusEnum.LOCKED]: {
    value: GitHubTokenResponseAccountStatusEnum.LOCKED,
    label: 'Bị khóa',
    badgeClass:
      'border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300',
    bannerClass:
      'border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/30 text-red-800 dark:text-red-200',
    icon: Lock,
    isProblem: true,
  },
  [GitHubTokenResponseAccountStatusEnum.INVALID_TOKEN]: {
    value: GitHubTokenResponseAccountStatusEnum.INVALID_TOKEN,
    label: 'Token lỗi',
    badgeClass:
      'border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300',
    bannerClass:
      'border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/30 text-red-800 dark:text-red-200',
    icon: XCircle,
    isProblem: true,
  },
  [GitHubTokenResponseAccountStatusEnum.FORBIDDEN]: {
    value: GitHubTokenResponseAccountStatusEnum.FORBIDDEN,
    label: 'Bị từ chối',
    badgeClass:
      'border-orange-200 dark:border-orange-900/60 bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300',
    bannerClass:
      'border-orange-200 dark:border-orange-900/60 bg-orange-50/75 dark:bg-orange-950/30 text-orange-800 dark:text-orange-200',
    icon: Ban,
    isProblem: true,
  },
  [GitHubTokenResponseAccountStatusEnum.RATE_LIMITED]: {
    value: GitHubTokenResponseAccountStatusEnum.RATE_LIMITED,
    label: 'Giới hạn tốc độ',
    badgeClass:
      'border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300',
    bannerClass:
      'border-amber-200 dark:border-amber-900/60 bg-amber-50/75 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200',
    icon: Clock,
    isProblem: true,
  },
  [GitHubTokenResponseAccountStatusEnum.ERROR]: {
    value: GitHubTokenResponseAccountStatusEnum.ERROR,
    label: 'Lỗi kiểm tra',
    badgeClass:
      'border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300',
    bannerClass:
      'border-rose-200 dark:border-rose-900/60 bg-rose-50/75 dark:bg-rose-950/30 text-rose-800 dark:text-rose-200',
    icon: AlertTriangle,
    isProblem: true,
  },
  [GitHubTokenResponseAccountStatusEnum.UNKNOWN]: {
    value: GitHubTokenResponseAccountStatusEnum.UNKNOWN,
    label: 'Chưa kiểm tra',
    badgeClass:
      'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400',
    bannerClass:
      'border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300',
    icon: HelpCircle,
    isProblem: false,
  },
};

export const ACCOUNT_STATUS_ORDER: AccountStatusValue[] = [
  GitHubTokenResponseAccountStatusEnum.ACTIVE,
  GitHubTokenResponseAccountStatusEnum.LOCKED,
  GitHubTokenResponseAccountStatusEnum.INVALID_TOKEN,
  GitHubTokenResponseAccountStatusEnum.FORBIDDEN,
  GitHubTokenResponseAccountStatusEnum.RATE_LIMITED,
  GitHubTokenResponseAccountStatusEnum.ERROR,
  GitHubTokenResponseAccountStatusEnum.UNKNOWN,
];

export function normalizeAccountStatus(status?: string | null): AccountStatusValue {
  if (!status) return GitHubTokenResponseAccountStatusEnum.UNKNOWN;
  const upper = status.trim().toUpperCase() as AccountStatusValue;
  return upper in ACCOUNT_STATUS_META
    ? upper
    : GitHubTokenResponseAccountStatusEnum.UNKNOWN;
}

export function getAccountStatusMeta(status?: string | null): AccountStatusMeta {
  return ACCOUNT_STATUS_META[normalizeAccountStatus(status)];
}

export function isProblemAccountStatus(status?: string | null): boolean {
  return getAccountStatusMeta(status).isProblem;
}

export function matchesAccountStatusFilter(
  status: string | null | undefined,
  filter: AccountStatusFilter
): boolean {
  if (filter === 'ALL') return true;
  const normalized = normalizeAccountStatus(status);
  if (filter === 'PROBLEMS') return ACCOUNT_STATUS_META[normalized].isProblem;
  return normalized === filter;
}

interface TokenAccountStatusBadgeProps {
  status?: string | null;
  compact?: boolean;
  title?: string;
}

export function TokenAccountStatusBadge({
  status,
  compact = false,
  title,
}: TokenAccountStatusBadgeProps) {
  const meta = getAccountStatusMeta(status);
  const Icon = meta.icon;

  return (
    <span
      title={title || `Trạng thái tài khoản GitHub: ${meta.label} (${meta.value})`}
      className={`inline-flex items-center gap-1 rounded-full border font-medium whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
      } ${meta.badgeClass}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{meta.label}</span>
    </span>
  );
}

interface TokenStatusCheckBannerProps {
  result: GitHubTokenAccountStatusResponse;
  onDismiss: () => void;
}

export function TokenStatusCheckBanner({
  result,
  onDismiss,
}: TokenStatusCheckBannerProps) {
  const currentMeta = getAccountStatusMeta(result.accountStatus);
  const previousStatus = result.previousAccountStatus
    ? normalizeAccountStatus(result.previousAccountStatus)
    : null;
  const statusChanged =
    previousStatus !== null && previousStatus !== currentMeta.value;
  const previousMeta = previousStatus ? ACCOUNT_STATUS_META[previousStatus] : null;
  const Icon = currentMeta.icon;

  return (
    <div
      className={`mt-1.5 flex items-start justify-between gap-2.5 rounded-lg border px-3 py-2 text-[11px] ${currentMeta.bannerClass}`}
    >
      <div className="flex items-start gap-2 min-w-0">
        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-medium">
            <span>
              Kiểm tra status: {currentMeta.label} ({currentMeta.value})
            </span>
            {statusChanged && previousMeta && (
              <span className="font-mono text-[10px] opacity-80">
                {previousMeta.value} → {currentMeta.value}
              </span>
            )}
            {result.httpStatus !== undefined && (
              <span className="rounded bg-black/5 dark:bg-white/10 px-1.5 py-0.25 font-mono text-[10px]">
                HTTP {result.httpStatus}
              </span>
            )}
            {result.checkedAt && (
              <span className="font-mono text-[10px] opacity-75 tabular-nums">
                {formatDateTime(result.checkedAt)}
              </span>
            )}
          </div>
          {result.message && (
            <p className="opacity-90 break-words">{result.message}</p>
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Ẩn kết quả kiểm tra trạng thái"
        className="cursor-pointer shrink-0 rounded p-0.5 opacity-70 hover:opacity-100 transition-opacity"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
