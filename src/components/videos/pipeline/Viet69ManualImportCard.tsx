import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  Copy,
  Eye,
  Loader2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import type {
  Viet69ImportResponse,
  Viet69SlugStatusResponse,
} from '../../../api/generated/data-contracts';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useCopyFeedback } from '../../../hooks/useCopyFeedback';
import { formatDateTime, formatFileSize } from '../../../utils/format';

interface Viet69ManualImportCardProps {
  externalSlug?: string;
  onImported: () => void;
  onOpenDbInspector: (videoId: string) => void;
  onAuthFailure: (message: string) => void;
}

export function Viet69ManualImportCard({
  externalSlug,
  onImported,
  onOpenDbInspector,
  onAuthFailure,
}: Viet69ManualImportCardProps) {
  const { serverConfig } = useAuth();
  const client = useBackendClient();
  const { notify } = useToast();
  const { copyText } = useCopyFeedback();

  const [slug, setSlug] = useState(externalSlug ?? '');
  const [itag, setItag] = useState('');
  const [threads, setThreads] = useState('3');

  const [checking, setChecking] = useState(false);
  const [slugStatus, setSlugStatus] = useState<Viet69SlugStatusResponse | null>(null);

  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<Viet69ImportResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const runCheckSlug = async (targetSlug?: string) => {
    const value = (targetSlug ?? slug).trim();
    if (!value) return;
    setChecking(true);
    setError(null);
    try {
      const res = await executeApi(
        client.v1.getSlugStatus({ slug: value }),
        serverConfig.useProxy
      );
      setSlugStatus(res ?? null);
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.isAuthFailure) onAuthFailure(err.message);
        setError(err.message);
      } else {
        setError('Không thể kiểm tra trạng thái slug.');
      }
    } finally {
      setChecking(false);
    }
  };

  const runImport = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = slug.trim();
    if (!value) return;
    setImporting(true);
    setError(null);
    setImportResult(null);
    try {
      const parsedItag = itag.trim() ? Number(itag.trim()) : undefined;
      const parsedThreads = Math.max(1, Number(threads) || 3);
      const res = await executeApi(
        client.v1.importFromViet69({
          slug: value,
          itag: Number.isFinite(parsedItag) ? parsedItag : undefined,
          threads: parsedThreads,
        }),
        serverConfig.useProxy
      );
      setImportResult(res ?? null);
      notify({
        tone: 'success',
        title: `Viet69 Import: ${res?.status || 'Hoàn tất'}`,
        description: res?.message || `Đã xử lý slug "${res?.videoId || value}".`,
      });
      onImported();
      await runCheckSlug(res?.videoId || value);
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.isAuthFailure) onAuthFailure(err.message);
        setError(err.message);
      } else {
        setError('Import từ Viet69 thất bại.');
      }
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Import thủ công & Kiểm tra trạng thái Slug Viet69
          </h3>
          <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            POST /v1/api/viet69/import · GET /v1/api/viet69/page-crawl/slug-status
          </p>
        </div>
      </div>

      <form onSubmit={(e) => void runImport(e)} className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-7">
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="Nhập slug hoặc URL đầy đủ Viet69 (vd: em-2k3-xuat-khau-lao-dong-nhat-ban)"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="md:col-span-2">
            <input
              type="number"
              value={itag}
              onChange={(e) => setItag(e.target.value)}
              placeholder="itag (auto)"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
            />
          </div>
          <div className="md:col-span-3 flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={16}
              value={threads}
              onChange={(e) => setThreads(e.target.value)}
              title="Số luồng tải song song"
              className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
            />
            <span className="text-[11px] text-slate-500 dark:text-slate-400">luồng</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!slug.trim() || checking}
            onClick={() => void runCheckSlug()}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            {checking ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" />
            )}
            Kiểm tra trạng thái Slug
          </button>

          <button
            type="submit"
            disabled={!slug.trim() || importing}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-medium text-white disabled:opacity-50"
          >
            {importing ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CloudUpload className="h-3.5 w-3.5" />
            )}
            {importing ? 'Đang tách HLS & Upload GitHub...' : 'Import HLS sang GitHub'}
          </button>
        </div>
      </form>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {slugStatus && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3.5 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
              Slug: {slugStatus.slug || slug}
            </span>
            {slugStatus.existsInDatabase && slugStatus.slug && (
              <button
                type="button"
                onClick={() => onOpenDbInspector(slugStatus.slug!)}
                className="cursor-pointer inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <Eye className="h-3.5 w-3.5" />
                Mở chi tiết trong DB
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
            {[
              { label: 'Trong DB', ok: slugStatus.existsInDatabase },
              { label: 'HLS Custom Domain', ok: slugStatus.hasCustomDomainM3u8 },
              { label: 'Đang trong Queue', ok: slugStatus.queued },
              { label: 'Đang Import', ok: slugStatus.currentlyImporting },
              { label: 'Đang Cooldown', ok: slugStatus.inCooldown, danger: true },
            ].map((flag) => (
              <div
                key={flag.label}
                className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-2.5 py-1.5"
              >
                {flag.ok ? (
                  flag.danger ? (
                    <XCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />
                  ) : (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  )
                ) : (
                  <span className="h-2 w-2 rounded-full bg-slate-300 dark:bg-slate-600 shrink-0" />
                )}
                <span className="truncate text-slate-700 dark:text-slate-300">{flag.label}</span>
              </div>
            ))}
          </div>

          {(slugStatus.cooldownUntil || slugStatus.lastError) && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-2.5 text-[11px] text-amber-900 dark:text-amber-300 space-y-1">
              {slugStatus.cooldownUntil && (
                <p>Hết cooldown lúc: {formatDateTime(slugStatus.cooldownUntil)}</p>
              )}
              {slugStatus.lastError && <p className="font-mono break-all">Lỗi: {slugStatus.lastError}</p>}
            </div>
          )}
        </div>
      )}

      {importResult && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/25 p-3.5 text-xs space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              Kết quả Import: {importResult.status || 'OK'}
            </span>
            {importResult.videoId && (
              <button
                type="button"
                onClick={() => onOpenDbInspector(importResult.videoId!)}
                className="cursor-pointer inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
              >
                <Eye className="h-3.5 w-3.5" />
                Mở bản ghi {importResult.videoId}
              </button>
            )}
          </div>
          {importResult.title && (
            <p className="font-medium text-slate-900 dark:text-slate-100">{importResult.title}</p>
          )}
          {importResult.message && (
            <p className="text-emerald-700 dark:text-emerald-400">{importResult.message}</p>
          )}
          <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-slate-600 dark:text-slate-300">
            {importResult.repository && <span>Repo: {importResult.repository}</span>}
            {importResult.segmentCount !== undefined && (
              <span>Segments: {importResult.segmentCount}</span>
            )}
            {importResult.videoSizeBytes !== undefined && (
              <span>Dung lượng: {formatFileSize(importResult.videoSizeBytes)}</span>
            )}
            {(importResult.categoryIds?.length ?? 0) > 0 && (
              <span>Categories: {importResult.categoryIds!.join(', ')}</span>
            )}
          </div>
          {importResult.videoUrl && (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-white/80 dark:bg-slate-900/70 px-2.5 py-1.5 font-mono text-[11px]">
              <span className="truncate text-slate-700 dark:text-slate-300">
                {importResult.videoUrl}
              </span>
              <button
                type="button"
                onClick={() => void copyText(importResult.videoUrl || '')}
                className="cursor-pointer shrink-0 inline-flex items-center gap-1 text-blue-600 dark:text-blue-400"
              >
                <Copy className="h-3 w-3" />
                Copy M3U8
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
