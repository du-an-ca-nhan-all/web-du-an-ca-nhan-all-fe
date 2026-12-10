import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  Eye,
  ListOrdered,
  Loader2,
} from 'lucide-react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import type {
  Viet69ImportCooldownResponse,
  Viet69ImportQueueResponse,
  Viet69PageCrawlStatusResponse,
} from '../../../api/generated/data-contracts';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { formatDateTime, formatDurationSeconds } from '../../../utils/format';
import { Viet69VideoDrawer } from '../viet69/Viet69VideoDrawer';
import { Viet69JobStatusCards } from './Viet69JobStatusCards';
import { Viet69ManualImportCard } from './Viet69ManualImportCard';

interface Viet69PipelinePanelProps {
  status: Viet69PageCrawlStatusResponse | null;
  statusLoading: boolean;
  statusError: string | null;
  onRefreshStatus: () => Promise<void>;
  onImported: () => void;
  onOpenDbInspector: (videoId: string) => void;
  onAuthFailure: (message: string) => void;
}

export function Viet69PipelinePanel({
  status,
  statusLoading,
  statusError,
  onRefreshStatus,
  onImported,
  onOpenDbInspector,
  onAuthFailure,
}: Viet69PipelinePanelProps) {
  const { serverConfig } = useAuth();
  const client = useBackendClient();
  const { notify } = useToast();

  const [autoRefresh, setAutoRefresh] = useState(false);

  const [queueOffset, setQueueOffset] = useState(0);
  const [queueLimit, setQueueLimit] = useState(50);
  const [queueData, setQueueData] = useState<Viet69ImportQueueResponse | null>(null);
  const [queueLoading, setQueueLoading] = useState(false);

  const [cooldownsData, setCooldownsData] = useState<Viet69ImportCooldownResponse | null>(null);
  const [cooldownsLoading, setCooldownsLoading] = useState(false);
  const [importingSlug, setImportingSlug] = useState<string | null>(null);
  const [previewSlug, setPreviewSlug] = useState<string | null>(null);

  const loadQueue = useCallback(async () => {
    setQueueLoading(true);
    try {
      const res = await executeApi(
        client.v1.getQueue({ offset: queueOffset, limit: queueLimit }),
        serverConfig.useProxy
      );
      setQueueData(res ?? null);
    } catch (err) {
      if (err instanceof ApiClientError && err.isAuthFailure) {
        onAuthFailure(err.message);
      }
    } finally {
      setQueueLoading(false);
    }
  }, [client, serverConfig.useProxy, queueOffset, queueLimit, onAuthFailure]);

  const loadCooldowns = useCallback(async () => {
    setCooldownsLoading(true);
    try {
      const res = await executeApi(client.v1.getCooldowns(), serverConfig.useProxy);
      setCooldownsData(res ?? null);
    } catch (err) {
      if (err instanceof ApiClientError && err.isAuthFailure) {
        onAuthFailure(err.message);
      }
    } finally {
      setCooldownsLoading(false);
    }
  }, [client, serverConfig.useProxy, onAuthFailure]);

  const refreshAll = useCallback(async () => {
    await Promise.all([onRefreshStatus(), loadQueue(), loadCooldowns()]);
  }, [onRefreshStatus, loadQueue, loadCooldowns]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  useEffect(() => {
    void loadCooldowns();
  }, [loadCooldowns]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = window.setInterval(() => {
      void refreshAll();
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [autoRefresh, refreshAll]);

  const handleQuickImport = async (slug: string) => {
    setImportingSlug(slug);
    try {
      const res = await executeApi(
        client.v1.importFromViet69({ slug, threads: 3 }),
        serverConfig.useProxy
      );
      notify({
        tone: 'success',
        title: `Import ${res?.status || 'Hoàn tất'}`,
        description: res?.message || `Đã xử lý "${slug}".`,
      });
      onImported();
      await refreshAll();
    } catch (err) {
      if (err instanceof ApiClientError && err.isAuthFailure) {
        onAuthFailure(err.message);
      }
      notify({
        tone: 'error',
        title: `Import "${slug}" thất bại`,
        description: err instanceof Error ? err.message : 'Vui lòng thử lại.',
      });
    } finally {
      setImportingSlug(null);
    }
  };

  const queueItems = queueData?.items ?? [];
  const queueTotal = queueData?.total ?? 0;
  const cooldownItems = cooldownsData?.items ?? [];

  return (
    <div className="space-y-5">
      <Viet69ManualImportCard
        onImported={() => {
          onImported();
          void refreshAll();
        }}
        onOpenDbInspector={onOpenDbInspector}
        onAuthFailure={onAuthFailure}
      />

      {statusError && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3.5 text-xs text-red-700 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{statusError}</span>
        </div>
      )}

      <Viet69JobStatusCards
        status={status}
        loading={statusLoading || queueLoading || cooldownsLoading}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh((prev) => !prev)}
        onRefresh={() => void refreshAll()}
      />

      {/* Queue & Cooldowns 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* FIFO Queue */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 px-4 py-3">
            <div className="flex items-center gap-2">
              <ListOrdered className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <div>
                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Hàng đợi Import FIFO ({queueTotal})
                </h4>
                <p className="font-mono text-[10px] text-slate-400">
                  GET /v1/api/viet69/page-crawl/queue
                </p>
              </div>
            </div>
            <select
              value={queueLimit}
              onChange={(e) => {
                setQueueOffset(0);
                setQueueLimit(Number(e.target.value));
              }}
              className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-[11px] text-slate-700 dark:text-slate-200"
            >
              <option value={20}>20 / trang</option>
              <option value={50}>50 / trang</option>
              <option value={100}>100 / trang</option>
              <option value={200}>200 / trang</option>
            </select>
          </div>

          <div className="flex-1 max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {queueItems.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                {queueLoading ? 'Đang tải queue...' : 'Queue hiện đang trống.'}
              </p>
            ) : (
              queueItems.map((slug, idx) => (
                <div
                  key={`${slug}-${idx}`}
                  className="flex items-center justify-between gap-2 px-4 py-2 text-xs hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-[10px] text-slate-400 w-7 shrink-0">
                      #{queueOffset + idx + 1}
                    </span>
                    <span className="font-mono text-slate-800 dark:text-slate-200 truncate">
                      {slug}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewSlug(slug)}
                      className="cursor-pointer rounded-md border border-slate-200 dark:border-slate-700 p-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      title="Xem chi tiết & streams trên Viet69"
                    >
                      <Eye className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={importingSlug === slug}
                      onClick={() => void handleQuickImport(slug)}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[10px] font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 disabled:opacity-50"
                    >
                      {importingSlug === slug ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <CloudUpload className="h-3 w-3" />
                      )}
                      Import ngay
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 px-4 py-2 text-[11px] text-slate-500">
            <span>
              Offset {queueOffset} · Hiển thị {queueItems.length}/{queueTotal}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={queueOffset <= 0 || queueLoading}
                onClick={() => setQueueOffset((o) => Math.max(0, o - queueLimit))}
                className="cursor-pointer rounded border border-slate-200 dark:border-slate-700 p-1 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={queueOffset + queueLimit >= queueTotal || queueLoading}
                onClick={() => setQueueOffset((o) => o + queueLimit)}
                className="cursor-pointer rounded border border-slate-200 dark:border-slate-700 p-1 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Cooldowns */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 px-4 py-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <div>
                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Danh sách Cooldown do lỗi ({cooldownsData?.total ?? cooldownItems.length})
                </h4>
                <p className="font-mono text-[10px] text-slate-400">
                  GET /v1/api/viet69/page-crawl/cooldowns
                </p>
              </div>
            </div>
          </div>

          <div className="flex-1 max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {cooldownItems.length === 0 ? (
              <p className="px-4 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                {cooldownsLoading
                  ? 'Đang tải danh sách cooldown...'
                  : 'Không có slug nào đang trong thời gian chờ cooldown.'}
              </p>
            ) : (
              cooldownItems.map((item, idx) => (
                <div key={`${item.slug}-${idx}`} className="p-3.5 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.slug}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="rounded bg-amber-100 dark:bg-amber-950/60 px-2 py-0.5 font-mono text-[10px] font-medium text-amber-800 dark:text-amber-300">
                        Còn {formatDurationSeconds(item.remainingSeconds ?? 0)}
                      </span>
                      {item.slug && (
                        <>
                          <button
                            type="button"
                            onClick={() => setPreviewSlug(item.slug!)}
                            className="cursor-pointer rounded-md border border-slate-200 dark:border-slate-700 p-1 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            title="Xem chi tiết trên Viet69"
                          >
                            <Eye className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={importingSlug === item.slug}
                            onClick={() => void handleQuickImport(item.slug!)}
                            className="cursor-pointer rounded-md border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[10px] font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 disabled:opacity-50"
                          >
                            {importingSlug === item.slug ? '...' : 'Thử lại'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Thử lại sau: {formatDateTime(item.retryAfter)}
                  </p>
                  {item.lastError && (
                    <p className="rounded bg-red-50/70 dark:bg-red-950/30 px-2.5 py-1.5 font-mono text-[10px] text-red-700 dark:text-red-300 break-all">
                      {item.lastError}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      <Viet69VideoDrawer
        targetVideo={previewSlug}
        onClose={() => setPreviewSlug(null)}
        onOpenDbInspector={onOpenDbInspector}
        onImported={() => {
          onImported();
          void refreshAll();
        }}
        onAuthFailure={onAuthFailure}
      />
    </div>
  );
}
