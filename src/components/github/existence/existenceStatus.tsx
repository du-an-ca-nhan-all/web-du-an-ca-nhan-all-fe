import { AlertTriangle, CheckCircle2, Flag, HelpCircle, XCircle } from 'lucide-react';
import { formatShortDate } from '../../../utils/format';

export type ExistenceStatusValue =
  | 'UNKNOWN'
  | 'EXISTS'
  | 'FLAGGED'
  | 'DELETED'
  | 'UNVERIFIED';
export type ExistenceFilter = 'all' | ExistenceStatusValue;

export function normalizeExistenceStatus(status?: string | null): ExistenceStatusValue {
  switch ((status || '').trim().toUpperCase()) {
    case 'EXISTS':
      return 'EXISTS';
    case 'FLAGGED':
      return 'FLAGGED';
    case 'DELETED':
      return 'DELETED';
    case 'UNVERIFIED':
      return 'UNVERIFIED';
    default:
      return 'UNKNOWN';
  }
}

export function isConfirmedDeleted(status?: string | null): boolean {
  return normalizeExistenceStatus(status) === 'DELETED';
}

export function isConfirmedFlagged(status?: string | null): boolean {
  return normalizeExistenceStatus(status) === 'FLAGGED';
}

export function isUnavailableOnGitHub(status?: string | null): boolean {
  const normalized = normalizeExistenceStatus(status);
  return normalized === 'DELETED' || normalized === 'FLAGGED';
}

export const EXISTENCE_FILTER_OPTIONS: ReadonlyArray<{
  id: ExistenceFilter;
  label: string;
}> = [
  { id: 'all', label: 'Tất cả trạng thái' },
  { id: 'FLAGGED', label: 'Bị gắn cờ' },
  { id: 'DELETED', label: 'Đã bị xoá' },
  { id: 'EXISTS', label: 'Còn tồn tại' },
  { id: 'UNVERIFIED', label: 'Không thể xác minh' },
  { id: 'UNKNOWN', label: 'Chưa kiểm tra' },
];

interface StatusVisual {
  label: string;
  classes: string;
  Icon: typeof CheckCircle2;
}

const STATUS_VISUALS: Record<ExistenceStatusValue, StatusVisual> = {
  EXISTS: {
    label: 'Còn tồn tại',
    classes:
      'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/35 text-emerald-700 dark:text-emerald-300',
    Icon: CheckCircle2,
  },
  FLAGGED: {
    label: 'Bị gắn cờ',
    classes:
      'border-orange-300 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300',
    Icon: Flag,
  },
  DELETED: {
    label: 'Đã bị xoá',
    classes:
      'border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300',
    Icon: XCircle,
  },
  UNVERIFIED: {
    label: 'Không thể xác minh',
    classes:
      'border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/35 text-amber-800 dark:text-amber-300',
    Icon: AlertTriangle,
  },
  UNKNOWN: {
    label: 'Chưa kiểm tra',
    classes:
      'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-400',
    Icon: HelpCircle,
  },
};

interface ExistenceStatusBadgeProps {
  status?: string | null;
  checkedAt?: string | null;
  message?: string | null;
  compact?: boolean;
}

export function ExistenceStatusBadge({
  status,
  checkedAt,
  message,
  compact = false,
}: ExistenceStatusBadgeProps) {
  const normalized = normalizeExistenceStatus(status);
  const { label, classes, Icon } = STATUS_VISUALS[normalized];
  const tooltipParts: string[] = [label];
  if (checkedAt) {
    tooltipParts.push(`Kiểm tra: ${formatShortDate(checkedAt)}`);
  }
  if (message?.trim()) {
    tooltipParts.push(message.trim());
  }

  return (
    <span
      title={tooltipParts.join(' · ')}
      className={`inline-flex items-center gap-1 rounded-full border font-medium whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
      } ${classes}`}
    >
      <Icon className="h-3 w-3 shrink-0" />
      <span>{label}</span>
    </span>
  );
}
