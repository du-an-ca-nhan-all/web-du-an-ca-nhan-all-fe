import { useCallback, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import type {
  Viet69ImportCooldownResponse,
  Viet69ImportQueueResponse,
  Viet69PageCrawlStatusResponse,
} from '../../../api/generated/data-contracts';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { Viet69VideoDrawer } from '../viet69/Viet69VideoDrawer';
import { Viet69BackfillStatusCard } from './Viet69BackfillStatusCard';
import { Viet69JobStatusCards } from './Viet69JobStatusCards';
import { Viet69ManualImportCard } from './Viet69ManualImportCard';
import { Viet69QueueAndCooldownGrid } from './Viet69QueueAndCooldownGrid';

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
  const [backfillRefreshTick, setBackfillRefreshTick] = useState(0);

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
    setBackfillRefreshTick((tick) => tick + 1);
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

      <Viet69BackfillStatusCard
        refreshSignal={backfillRefreshTick}
        onOpenDbInspector={onOpenDbInspector}
        onAuthFailure={onAuthFailure}
      />

      <Viet69JobStatusCards
        status={status}
        loading={statusLoading || queueLoading || cooldownsLoading}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={() => setAutoRefresh((prev) => !prev)}
        onRefresh={() => void refreshAll()}
      />

      <Viet69QueueAndCooldownGrid
        queueData={queueData}
        queueLoading={queueLoading}
        queueOffset={queueOffset}
        queueLimit={queueLimit}
        onChangeQueueOffset={setQueueOffset}
        onChangeQueueLimit={(nextLimit) => {
          setQueueOffset(0);
          setQueueLimit(nextLimit);
        }}
        cooldownsData={cooldownsData}
        cooldownsLoading={cooldownsLoading}
        importingSlug={importingSlug}
        onPreviewSlug={setPreviewSlug}
        onQuickImport={(slug) => void handleQuickImport(slug)}
      />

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
