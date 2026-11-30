import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  ExternalLink,
  FileArchive,
  HardDrive,
  Layers,
  Loader2,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GetLatestBackupManifestParams,
  type PostgresBackupManifest,
  type PostgresBackupResult,
  type PostgresRestoreResult,
} from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatDateTime, formatFileSize } from '../utils/format';
import { PostgresRestoreModal } from './PostgresRestoreModal';

interface PostgresBackupViewProps {
  onAuthFailure: (message: string) => void;
}

export function PostgresBackupView({ onAuthFailure }: PostgresBackupViewProps) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  // Optional manifest source filter
  const [showSourceFilter, setShowSourceFilter] = useState(false);
  const [repository, setRepository] = useState('');
  const [branch, setBranch] = useState('');
  const [folderPath, setFolderPath] = useState('');

  // Manifest state
  const [manifest, setManifest] = useState<PostgresBackupManifest | null>(null);
  const [loadingManifest, setLoadingManifest] = useState(true);
  const [manifestError, setManifestError] = useState<string | null>(null);

  // Trigger backup state
  const [backingUp, setBackingUp] = useState(false);
  const [backupResult, setBackupResult] = useState<PostgresBackupResult | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);

  // Restore modal & result state
  const [restoreModalOpen, setRestoreModalOpen] = useState(false);
  const [restoreResult, setRestoreResult] = useState<PostgresRestoreResult | null>(null);

  // Copy feedback
  const [copiedValue, setCopiedValue] = useState<string | null>(null);

  const loadManifest = useCallback(
    async (override?: { repository?: string; branch?: string; folderPath?: string }) => {
      setLoadingManifest(true);
      setManifestError(null);

      const query: GetLatestBackupManifestParams = {};
      const repoVal = (override?.repository ?? repository).trim();
      const branchVal = (override?.branch ?? branch).trim();
      const folderVal = (override?.folderPath ?? folderPath).trim();
      if (repoVal) query.repository = repoVal;
      if (branchVal) query.branch = branchVal;
      if (folderVal) query.folderPath = folderVal;

      try {
        const data = await executeApi(
          v1.getLatestBackupManifest(query),
          serverConfig.useProxy
        );
        setManifest(data ?? null);
      } catch (err) {
        if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
          onAuthFailure(err.message);
          return;
        }
        setManifest(null);
        setManifestError(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể tải manifest bản backup PostgreSQL từ GitHub.'
        );
      } finally {
        setLoadingManifest(false);
      }
    },
    [v1, serverConfig.useProxy, repository, branch, folderPath, onAuthFailure]
  );

  useEffect(() => {
    void loadManifest({ repository: '', branch: '', folderPath: '' });
    // Load default manifest on initial mount or when backend client changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v1, serverConfig.useProxy]);

  const handleApplySourceFilter = (event: FormEvent) => {
    event.preventDefault();
    void loadManifest();
  };

  const handleResetSourceFilter = () => {
    setRepository('');
    setBranch('');
    setFolderPath('');
    void loadManifest({ repository: '', branch: '', folderPath: '' });
  };

  const handleTriggerBackup = async () => {
    if (backingUp) return;
    setBackingUp(true);
    setBackupError(null);
    try {
      const result = await executeApi(v1.triggerBackupNow(), serverConfig.useProxy);
      setBackupResult(result);
      notify({
        tone: result.success === false ? 'error' : 'success',
        title:
          result.success === false
            ? 'Sao lưu PostgreSQL thất bại'
            : 'Đã sao lưu PostgreSQL lên GitHub',
        description:
          result.message ||
          `${result.fileName || 'pg_backup_last.sql.gz'} · ${formatFileSize(result.fileSizeBytes)} · ${result.totalParts ?? 1} part`,
      });
      void loadManifest();
    } catch (err) {
      if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
        onAuthFailure(err.message);
        return;
      }
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Không thể thực thi sao lưu PostgreSQL ngay lúc này.';
      setBackupError(msg);
      notify({ tone: 'error', title: 'Sao lưu thất bại', description: msg });
    } finally {
      setBackingUp(false);
    }
  };

  const handleCopy = async (value?: string | null) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedValue(value);
      window.setTimeout(() => {
        setCopiedValue((prev) => (prev === value ? null : prev));
      }, 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const hasCustomSource = Boolean(repository.trim() || branch.trim() || folderPath.trim());
  const parts = Array.isArray(manifest?.parts) ? manifest.parts : [];
  const schemas = Array.isArray(manifest?.schemas) ? manifest.schemas : [];

  return (
    <div className="space-y-5">
      {/* Overview Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Bản backup mới nhất
            </span>
            <Clock className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <p className="mt-1.5 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-slate-50 truncate">
            {manifest?.createdAt ? formatDateTime(manifest.createdAt) : '—'}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {manifest?.engine || 'PostgreSQL'}
            {manifest?.version !== undefined ? ` · v${manifest.version}` : ''}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Tổng dung lượng
            </span>
            <HardDrive className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {formatFileSize(manifest?.totalSizeBytes)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Chunk tối đa: {formatFileSize(manifest?.chunkSizeBytes)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Số phần (Chunks)
            </span>
            <FileArchive className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {manifest?.totalParts ?? parts.length}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {manifest?.fileName || 'pg_backup_last.sql.gz'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Schemas sao lưu
            </span>
            <Layers className="h-3.5 w-3.5 text-slate-400" />
          </div>
          <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {schemas.length}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {schemas.length > 0 ? schemas.join(', ') : 'Chưa có dữ liệu'}
          </p>
        </div>
      </div>

      {/* Action Toolbar Card */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Điều khiển sao lưu &amp; phục hồi
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Gộp các schema PostgreSQL thành <span className="font-mono">pg_backup_last.sql.gz</span>, chia nhỏ chunk kèm <span className="font-mono">manifest.json</span> và upload nguyên tử (1 commit) lên GitHub.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowSourceFilter((prev) => !prev)}
              className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                showSourceFilter || hasCustomSource
                  ? 'border-blue-300 dark:border-blue-800 bg-blue-50/70 dark:bg-blue-950/35 text-blue-700 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Nguồn GitHub{hasCustomSource ? ' (Tuỳ chỉnh)' : ''}
            </button>

            <button
              type="button"
              onClick={() => void loadManifest()}
              disabled={loadingManifest || backingUp}
              title="Tải lại manifest"
              aria-label="Tải lại manifest"
              className="cursor-pointer inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingManifest ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setRestoreModalOpen(true)}
              disabled={backingUp}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/30 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/55 disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Phục hồi DB
            </button>

            <button
              type="button"
              onClick={() => void handleTriggerBackup()}
              disabled={backingUp}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-2 text-xs font-medium text-white shadow-xs disabled:opacity-50 transition-colors whitespace-nowrap"
            >
              {backingUp ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5" />
              )}
              {backingUp ? 'Đang sao lưu...' : 'Sao lưu ngay'}
            </button>
          </div>
        </div>

        {/* Optional Source Override Filter */}
        {showSourceFilter && (
          <form
            onSubmit={handleApplySourceFilter}
            className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-5 py-3.5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Repository (tùy chọn)
                </span>
                <input
                  type="text"
                  value={repository}
                  onChange={(e) => setRepository(e.target.value)}
                  placeholder="org/repo (mặc định)"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Branch (tùy chọn)
                </span>
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="main (mặc định)"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Folder Path (tùy chọn)
                </span>
                <input
                  type="text"
                  value={folderPath}
                  onChange={(e) => setFolderPath(e.target.value)}
                  placeholder="backups/postgres (mặc định)"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </label>
            </div>
            <div className="mt-3 flex items-center justify-end gap-2">
              {hasCustomSource && (
                <button
                  type="button"
                  onClick={handleResetSourceFilter}
                  className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Đặt về mặc định
                </button>
              )}
              <button
                type="submit"
                disabled={loadingManifest}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white px-3 py-1.5 text-xs font-medium text-white dark:text-slate-900 disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`h-3 w-3 ${loadingManifest ? 'animate-spin' : ''}`} />
                Tải manifest theo nguồn này
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Latest Backup Trigger Result Banner */}
      {backupResult && (
        <section
          className={`rounded-xl border p-4 text-xs space-y-2.5 ${
            backupResult.success === false
              ? 'border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/25'
              : 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/25'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2 min-w-0">
              {backupResult.success === false ? (
                <AlertCircle className="mt-0.5 h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              <div className="min-w-0 space-y-1">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Kết quả sao lưu vừa chạy · {backupResult.message || (backupResult.success === false ? 'Thất bại' : 'Thành công')}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                  {backupResult.repository && (
                    <span>
                      Repo: <strong className="font-mono">{backupResult.repository}</strong>
                    </span>
                  )}
                  {backupResult.fileName && (
                    <span>
                      File: <strong className="font-mono">{backupResult.fileName}</strong>
                    </span>
                  )}
                  {backupResult.fileSizeBytes !== undefined && (
                    <span>
                      Dung lượng: <strong className="font-mono">{formatFileSize(backupResult.fileSizeBytes)}</strong>
                    </span>
                  )}
                  {backupResult.totalParts !== undefined && (
                    <span>
                      Chunks: <strong className="font-mono">{backupResult.totalParts}</strong>
                    </span>
                  )}
                  {backupResult.commitSha && (
                    <span>
                      Commit: <strong className="font-mono">{backupResult.commitSha.slice(0, 10)}</strong>
                    </span>
                  )}
                  {backupResult.completedAt && (
                    <span>
                      Hoàn tất: <strong className="font-mono">{formatDateTime(backupResult.completedAt)}</strong>
                    </span>
                  )}
                </div>
                {backupResult.sha256 && (
                  <p className="font-mono text-[11px] text-slate-600 dark:text-slate-400 break-all">
                    SHA-256: {backupResult.sha256}
                  </p>
                )}
                {backupResult.manifestPath && (
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-mono text-slate-600 dark:text-slate-400">
                      Manifest: {backupResult.manifestPath}
                    </span>
                    {backupResult.manifestDownloadUrl && (
                      <a
                        href={backupResult.manifestDownloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Mở manifest.json
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setBackupResult(null)}
              aria-label="Đóng thông báo kết quả sao lưu"
              className="cursor-pointer rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}

      {/* Latest Restore Result Banner */}
      {restoreResult && (
        <section
          className={`rounded-xl border p-4 text-xs space-y-2 ${
            restoreResult.success === false
              ? 'border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/25'
              : 'border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/25'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2 min-w-0">
              {restoreResult.success === false ? (
                <AlertCircle className="mt-0.5 h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              )}
              <div className="min-w-0 space-y-1">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Kết quả phục hồi PostgreSQL · {restoreResult.message || (restoreResult.success === false ? 'Thất bại' : 'Thành công')}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                  {restoreResult.repository && (
                    <span>
                      Repo: <strong className="font-mono">{restoreResult.repository}</strong>
                    </span>
                  )}
                  {restoreResult.branch && (
                    <span>
                      Branch: <strong className="font-mono">{restoreResult.branch}</strong>
                    </span>
                  )}
                  {restoreResult.fileName && (
                    <span>
                      File: <strong className="font-mono">{restoreResult.fileName}</strong>
                    </span>
                  )}
                  {restoreResult.restoredSizeBytes !== undefined && (
                    <span>
                      Dung lượng phục hồi:{' '}
                      <strong className="font-mono">{formatFileSize(restoreResult.restoredSizeBytes)}</strong>
                    </span>
                  )}
                  {restoreResult.totalParts !== undefined && (
                    <span>
                      Chunks: <strong className="font-mono">{restoreResult.totalParts}</strong>
                    </span>
                  )}
                  {restoreResult.completedAt && (
                    <span>
                      Hoàn tất: <strong className="font-mono">{formatDateTime(restoreResult.completedAt)}</strong>
                    </span>
                  )}
                </div>
                {restoreResult.sha256 && (
                  <p className="font-mono text-[11px] text-slate-600 dark:text-slate-400 break-all">
                    SHA-256: {restoreResult.sha256}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRestoreResult(null)}
              aria-label="Đóng thông báo kết quả phục hồi"
              className="cursor-pointer rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      )}

      {backupError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-4 py-3 text-xs text-red-800 dark:text-red-300"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{backupError}</span>
        </div>
      )}

      {/* Manifest Detail & Chunks Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2 min-w-0">
            <Database className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              Chi tiết Manifest &amp; Danh sách Chunk
            </h3>
          </div>
          {manifest?.sha256 && (
            <button
              type="button"
              onClick={() => void handleCopy(manifest.sha256)}
              title={`Sao chép SHA-256: ${manifest.sha256}`}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#090D16] px-2.5 py-1 font-mono text-[11px] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>SHA-256: {manifest.sha256.slice(0, 14)}…</span>
              {copiedValue === manifest.sha256 ? (
                <Check className="h-3 w-3 text-emerald-600" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </button>
          )}
        </div>

        {loadingManifest ? (
          <div className="flex flex-col items-center justify-center py-14 text-xs text-slate-500 dark:text-slate-400 gap-2.5">
            <Loader2 className="h-5 w-5 animate-spin text-blue-600 dark:text-blue-400" />
            <span>Đang tải pg_backup_last.sql.gz.manifest.json từ GitHub...</span>
          </div>
        ) : manifestError ? (
          <div className="px-6 py-12 text-center space-y-2.5">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/40 text-red-500">
              <AlertCircle className="h-5 w-5" />
            </div>
            <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Không tải được manifest bản backup
            </p>
            <p className="mx-auto max-w-md text-xs text-slate-500 dark:text-slate-400">
              {manifestError}
            </p>
            <div className="pt-2 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => void loadManifest()}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Thử lại
              </button>
              <button
                type="button"
                onClick={() => void handleTriggerBackup()}
                disabled={backingUp}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs font-medium text-white disabled:opacity-50 transition-colors"
              >
                <Play className="h-3.5 w-3.5" />
                Tạo bản backup mới
              </button>
            </div>
          </div>
        ) : !manifest ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400">
              <Database className="h-5 w-5" />
            </div>
            <p className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Chưa có bản backup nào trên GitHub
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Nhấn <strong>Sao lưu ngay</strong> để xuất toàn bộ schema PostgreSQL và upload lên GitHub.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {/* Schemas strip */}
            {schemas.length > 0 && (
              <div className="px-5 py-3.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">
                  Schemas:
                </span>
                {schemas.map((schema) => (
                  <span
                    key={schema}
                    className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#090D16] px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:text-slate-300"
                  >
                    {schema}
                  </span>
                ))}
              </div>
            )}

            {/* Chunks table */}
            {parts.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                Manifest không có danh sách chunk (có thể là định dạng file đơn cũ).
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400">
                      <th className="py-2.5 pl-5 pr-3 font-medium whitespace-nowrap">Part #</th>
                      <th className="py-2.5 px-3 font-medium">Tên tệp chunk</th>
                      <th className="py-2.5 px-3 font-medium whitespace-nowrap">Dung lượng</th>
                      <th className="py-2.5 pl-3 pr-5 font-medium">SHA-256</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                    {parts.map((part, idx) => (
                      <tr
                        key={part.fileName || part.index || idx}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors"
                      >
                        <td className="py-2.5 pl-5 pr-3 font-mono font-semibold tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          #{part.index ?? idx + 1}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {part.fileName || '—'}
                        </td>
                        <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                          {formatFileSize(part.sizeBytes)}
                        </td>
                        <td className="py-2.5 pl-3 pr-5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {part.sha256 ? (
                            <button
                              type="button"
                              onClick={() => void handleCopy(part.sha256)}
                              title={`Sao chép SHA-256: ${part.sha256}`}
                              className="cursor-pointer inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                            >
                              <span>{part.sha256.slice(0, 20)}…</span>
                              {copiedValue === part.sha256 ? (
                                <Check className="h-3 w-3 text-emerald-600" />
                              ) : (
                                <Copy className="h-3 w-3" />
                              )}
                            </button>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>

      <PostgresRestoreModal
        open={restoreModalOpen}
        manifest={manifest}
        defaultSource={{ repository, branch, folderPath }}
        onClose={() => setRestoreModalOpen(false)}
        onRestored={(res) => setRestoreResult(res)}
        onAuthFailure={onAuthFailure}
      />
    </div>
  );
}
