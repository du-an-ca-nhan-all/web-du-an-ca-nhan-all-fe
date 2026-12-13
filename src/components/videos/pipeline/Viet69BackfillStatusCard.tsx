import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Database, Loader2, RefreshCw } from 'lucide-react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import type {
  Viet69BackfillCooldownResponse,
  Viet69BackfillStatusResponse,
} from '../../../api/generated/data-contracts';
import { useAuth } from '../../../context/AuthContext';
import { formatDateTime, formatDurationSeconds } from '../../../utils/format';

interface Viet69BackfillStatusCardProps {
  refreshSignal: number;
  onOpenDbInspector: (videoId: string) => void;
  onAuthFailure: (message: string) => void;
}

const IDLE_REASON_LABELS: Record<string, string> = {
  ALL_BACKFILLED: 'Đã đủ HUB_SERVER_M3U8_CUSTOM_DOMAIN cho toàn bộ kho',
  ALL_CANDIDATES_IN_COOLDOWN: 'Tất cả video thiếu nguồn đang trong thời gian chờ thử lại',
  NONE: 'Đang xử lý bình thường',
};

export function Viet69BackfillStatusCard({
  refreshSignal,
  onOpenDbInspector,
  onAuthFailure,
}: Viet69BackfillStatusCardProps) {
  const { serverConfig } = useAuth();
  const client = useBackendClient();
  const [status, setStatus] = useState<Viet69BackfillStatusResponse | null>(null);
  const [cooldowns, setCooldowns] = useState<Viet69BackfillCooldownResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [showCooldowns, setShowCooldowns] = useState(false);

  const loadBackfillData = useCallback(async () => {
    setLoading(true);
    try {
      const [statusRes, cooldownsRes] = await Promise.all([
        executeApi(client.v1.getBackfillStatus(), serverConfig.useProxy),
        executeApi(client.v1.getBackfillCooldowns({ offset: 0, limit: 20 }), serverConfig.useProxy),
      ]);
      setStatus(statusRes ?? null);
      setCooldowns(cooldownsRes ?? null);
    } catch (err) {
      if (err instanceof ApiClientError && err.isAuthFailure) {
        onAuthFailure(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [client, serverConfig.useProxy, onAuthFailure]);

  useEffect(() => {
    void loadBackfillData();
  }, [loadBackfillData, refreshSignal]);

  const backlog = status?.backlog;
  const runtime = status?.runtimeState;
  const lastSummary = runtime?.lastSummary;
  const idleReason = lastSummary?.idleReason ?? 'NONE';
  const cooldownItems = cooldowns?.items ?? [];

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <div>
            <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Backfill Job — Bổ sung HUB_SERVER_M3U8_CUSTOM_DOMAIN
            </h4>
            <p className="font-mono text-[10px] text-slate-400">
              GET /v1/api/viet69/backfill/status · {status?.storageMode ?? '—'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
              status?.enabled
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            {status?.enabled ? 'ĐANG BẬT' : 'ĐANG TẮT'}
          </span>
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadBackfillData()}
            className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
            Làm mới
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 text-xs">
        <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-2.5">
          <p className="text-[10px] text-slate-500">Tổng còn thiếu</p>
          <p className="mt-0.5 font-mono text-base font-bold text-slate-900 dark:text-slate-100">
            {backlog?.totalMissing ?? '—'}
          </p>
        </div>
        <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-2.5">
          <p className="text-[10px] text-slate-500">Tier 1: Có GOOGLE</p>
          <p className="mt-0.5 font-mono text-base font-semibold text-blue-600 dark:text-blue-400">
            {backlog?.withGoogle ?? '—'}
          </p>
        </div>
        <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-2.5">
          <p className="text-[10px] text-slate-500">Tier 2: Chỉ HUB_SERVER</p>
          <p className="mt-0.5 font-mono text-base font-semibold text-violet-600 dark:text-violet-400">
            {backlog?.hubServerOnly ?? '—'}
          </p>
        </div>
        <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-2.5">
          <p className="text-[10px] text-slate-500">Tier 3: Chỉ danh mục</p>
          <p className="mt-0.5 font-mono text-base font-semibold text-slate-700 dark:text-slate-300">
            {backlog?.catalogOnly ?? '—'}
          </p>
        </div>
        <div className="rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-2.5">
          <p className="text-[10px] text-slate-500">Đang Cooldown</p>
          <p className="mt-0.5 font-mono text-base font-semibold text-amber-600 dark:text-amber-400">
            {status?.cooldownCount ?? 0}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-50 dark:bg-slate-900/60 px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300">
        <div className="flex items-center gap-2">
          {idleReason === 'ALL_CANDIDATES_IN_COOLDOWN' ? (
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
          )}
          <span>
            {runtime?.running
              ? `Đang xử lý: ${runtime.currentVideoId ?? '...'}`
              : IDLE_REASON_LABELS[idleReason] ?? idleReason}
          </span>
        </div>
        <div className="font-mono text-[10px] text-slate-500">
          Lượt gần nhất: {formatDateTime(runtime?.lastRunAt)} · Tạo mới {runtime?.totalImported ?? 0} / Lỗi{' '}
          {runtime?.totalFailed ?? 0}
          {status?.earliestRetryAfter ? ` · Thử lại sớm nhất: ${formatDateTime(status.earliestRetryAfter)}` : ''}
        </div>
      </div>

      {cooldownItems.length > 0 && (
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setShowCooldowns((prev) => !prev)}
            className="cursor-pointer text-[11px] font-medium text-amber-700 dark:text-amber-400 hover:underline"
          >
            {showCooldowns
              ? `Ẩn danh sách cooldown backfill (${cooldowns?.total ?? cooldownItems.length})`
              : `Xem danh sách cooldown backfill (${cooldowns?.total ?? cooldownItems.length})`}
          </button>
          {showCooldowns && (
            <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800">
              {cooldownItems.map((item) => (
                <div key={item.videoId} className="p-2.5 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => item.videoId && onOpenDbInspector(item.videoId)}
                      className="cursor-pointer font-mono font-semibold text-blue-600 dark:text-blue-400 hover:underline truncate"
                    >
                      {item.videoId}
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0 font-mono text-[10px]">
                      <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-slate-700 dark:text-slate-300">
                        {item.category} ×{item.failureCount}
                      </span>
                      <span className="rounded bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 text-amber-800 dark:text-amber-300">
                        Còn {formatDurationSeconds(item.remainingSeconds ?? 0)}
                      </span>
                    </div>
                  </div>
                  {item.lastError && (
                    <p className="font-mono text-[10px] text-red-700 dark:text-red-300 break-all">
                      {item.lastError}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
