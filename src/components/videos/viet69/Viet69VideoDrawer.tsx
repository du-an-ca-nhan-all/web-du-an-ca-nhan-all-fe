import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  Copy,
  Download,
  ExternalLink,
  Eye,
  ImageOff,
  Loader2,
  RefreshCw,
  Tag,
  X,
} from 'lucide-react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import type {
  Viet69ImportResponse,
  Viet69SlugStatusResponse,
  Viet69VideoInfoResponse,
} from '../../../api/generated/data-contracts';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useCopyFeedback } from '../../../hooks/useCopyFeedback';
import { useEscapeKey } from '../../../hooks/useEscapeKey';
import { formatFileSize } from '../../../utils/format';
import { buildViet69DownloadUrl } from '../videoConstants';

interface Viet69VideoDrawerProps {
  targetVideo: string | null;
  onClose: () => void;
  onOpenDbInspector: (videoId: string) => void;
  onImported: () => void;
  onAuthFailure: (message: string) => void;
}

export function Viet69VideoDrawer({
  targetVideo,
  onClose,
  onOpenDbInspector,
  onImported,
  onAuthFailure,
}: Viet69VideoDrawerProps) {
  useEscapeKey(Boolean(targetVideo), onClose);
  const { serverConfig } = useAuth();
  const client = useBackendClient();
  const { notify } = useToast();
  const { copyText } = useCopyFeedback();

  const [info, setInfo] = useState<Viet69VideoInfoResponse | null>(null);
  const [slugStatus, setSlugStatus] = useState<Viet69SlugStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [threads, setThreads] = useState(3);
  const [importingItag, setImportingItag] = useState<number | 'auto' | null>(null);
  const [importResult, setImportResult] = useState<Viet69ImportResponse | null>(null);

  const loadInfo = useCallback(async () => {
    if (!targetVideo) return;
    setLoading(true);
    setError(null);
    setImportResult(null);
    try {
      const [infoRes, statusRes] = await Promise.all([
        executeApi(client.v1.getVideoInfo({ video: targetVideo }), serverConfig.useProxy),
        executeApi(client.v1.getSlugStatus({ slug: targetVideo }), serverConfig.useProxy).catch(
          () => null
        ),
      ]);
      setInfo(infoRes ?? null);
      setSlugStatus(statusRes ?? null);
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.isAuthFailure) onAuthFailure(err.message);
        setError(err.message);
      } else {
        setError('Không thể lấy chi tiết video từ Viet69.');
      }
    } finally {
      setLoading(false);
    }
  }, [client, serverConfig.useProxy, targetVideo, onAuthFailure]);

  useEffect(() => {
    if (!targetVideo) {
      setInfo(null);
      setSlugStatus(null);
      return;
    }
    void loadInfo();
  }, [targetVideo, loadInfo]);

  const handleImport = async (itag?: number) => {
    if (!targetVideo) return;
    setImportingItag(itag ?? 'auto');
    setImportResult(null);
    try {
      const res = await executeApi(
        client.v1.importFromViet69({
          slug: info?.id || targetVideo,
          itag,
          threads: Math.max(1, threads),
        }),
        serverConfig.useProxy
      );
      setImportResult(res ?? null);
      notify({
        tone: 'success',
        title: `Viet69 Import: ${res?.status || 'Hoàn tất'}`,
        description: res?.message || `Slug "${res?.videoId || targetVideo}" đã được xử lý.`,
      });
      onImported();
      const refreshedStatus = await executeApi(
        client.v1.getSlugStatus({ slug: info?.id || targetVideo }),
        serverConfig.useProxy
      ).catch(() => null);
      if (refreshedStatus) setSlugStatus(refreshedStatus);
    } catch (err) {
      if (err instanceof ApiClientError && err.isAuthFailure) {
        onAuthFailure(err.message);
      }
      notify({
        tone: 'error',
        title: 'Import từ Viet69 thất bại',
        description: err instanceof Error ? err.message : 'Vui lòng thử lại.',
      });
    } finally {
      setImportingItag(null);
    }
  };

  if (!targetVideo) return null;

  const streams = info?.streams ?? [];
  const tags = info?.tags ?? [];

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-950/45 dark:bg-black/65"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="viet69-drawer-title"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-2xl flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="min-w-0">
            <h2
              id="viet69-drawer-title"
              className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              {info?.title || targetVideo}
            </h2>
            <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {info?.id || targetVideo} · GET /v1/viet69/video
            </p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void loadInfo()}
              disabled={loading}
              className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng chi tiết Viet69"
              className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Slug DB / Pipeline Status Strip */}
          {slugStatus && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-3.5 py-2.5 text-[11px]">
              <span
                className={`rounded-md px-2 py-0.5 font-medium ${
                  slugStatus.existsInDatabase
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {slugStatus.existsInDatabase ? 'Đã có trong DB' : 'Chưa có trong DB'}
              </span>
              <span
                className={`rounded-md px-2 py-0.5 font-medium ${
                  slugStatus.hasCustomDomainM3u8
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                }`}
              >
                {slugStatus.hasCustomDomainM3u8 ? 'Có HLS Custom Domain' : 'Chưa có HLS Custom'}
              </span>
              {slugStatus.queued && (
                <span className="rounded-md bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 px-2 py-0.5 font-medium">
                  Đang trong Queue
                </span>
              )}
              {slugStatus.currentlyImporting && (
                <span className="rounded-md bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 px-2 py-0.5 font-medium">
                  Đang import...
                </span>
              )}
              {slugStatus.inCooldown && (
                <span className="rounded-md bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 px-2 py-0.5 font-medium">
                  Cooldown lỗi
                </span>
              )}
              {slugStatus.existsInDatabase && slugStatus.slug && (
                <button
                  type="button"
                  onClick={() => onOpenDbInspector(slugStatus.slug!)}
                  className="cursor-pointer ml-auto inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Mở bản ghi DB
                </button>
              )}
            </div>
          )}

          {loading && !info ? (
            <div className="py-12 text-center text-xs text-slate-500">
              <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-blue-600" />
              Đang phân tích metadata và luồng video từ Viet69...
            </div>
          ) : (
            info && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                  <div className="sm:col-span-2 aspect-video overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
                    {info.thumbnailUrl ? (
                      <img
                        src={info.thumbnailUrl}
                        alt={info.title || targetVideo}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageOff className="h-7 w-7 text-slate-400" />
                    )}
                  </div>
                  <div className="sm:col-span-3 space-y-2 text-xs">
                    {info.description && (
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        {info.description}
                      </p>
                    )}
                    {info.videoUrl && (
                      <a
                        href={info.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-blue-600 dark:text-blue-400 hover:underline break-all"
                      >
                        <ExternalLink className="h-3 w-3 shrink-0" />
                        {info.videoUrl}
                      </a>
                    )}
                    {info.googleVideoUrl && (
                      <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-2 space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-slate-500">
                          <span>Google Blogger Embed URL</span>
                          <button
                            type="button"
                            onClick={() => void copyText(info.googleVideoUrl || '')}
                            className="cursor-pointer inline-flex items-center gap-1 text-blue-600 dark:text-blue-400"
                          >
                            <Copy className="h-3 w-3" />
                            Copy
                          </button>
                        </div>
                        <p className="font-mono text-[11px] break-all text-slate-700 dark:text-slate-300">
                          {info.googleVideoUrl}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tags */}
                {tags.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                      <Tag className="h-3.5 w-3.5 text-slate-400" />
                      Tags ({tags.length})
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {tags.map((t, idx) => (
                        <a
                          key={`${t.id}-${idx}`}
                          href={t.url}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-0.5 text-[11px] text-slate-700 dark:text-slate-300 hover:border-blue-400"
                        >
                          {t.display || t.id}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Import + Thread Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 p-3.5">
                  <div className="flex items-center gap-2 text-xs">
                    <label className="text-slate-700 dark:text-slate-300 font-medium">
                      Số luồng tải (threads):
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={16}
                      value={threads}
                      onChange={(e) => setThreads(Math.max(1, Number(e.target.value) || 1))}
                      className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-mono text-slate-900 dark:text-slate-100"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={buildViet69DownloadUrl(serverConfig, {
                        video: info.id || targetVideo,
                        threads,
                      })}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Tải chất lượng cao nhất
                    </a>
                    <button
                      type="button"
                      disabled={importingItag !== null}
                      onClick={() => void handleImport(undefined)}
                      className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                    >
                      {importingItag === 'auto' ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CloudUpload className="h-3.5 w-3.5" />
                      )}
                      Import HLS sang GitHub
                    </button>
                  </div>
                </div>

                {importResult && (
                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/25 p-3.5 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 dark:text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        Import {importResult.status}
                      </span>
                      {importResult.videoId && (
                        <button
                          type="button"
                          onClick={() => onOpenDbInspector(importResult.videoId!)}
                          className="cursor-pointer font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          Xem trong kho DB
                        </button>
                      )}
                    </div>
                    {importResult.message && (
                      <p className="text-emerald-700 dark:text-emerald-400">{importResult.message}</p>
                    )}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      {importResult.repository && <span>Repo: {importResult.repository}</span>}
                      {importResult.segmentCount !== undefined && (
                        <span>Segments: {importResult.segmentCount}</span>
                      )}
                      {importResult.videoSizeBytes !== undefined && (
                        <span>Size: {formatFileSize(importResult.videoSizeBytes)}</span>
                      )}
                    </div>
                    {importResult.videoUrl && (
                      <p className="font-mono text-[11px] break-all text-slate-700 dark:text-slate-300">
                        M3U8: {importResult.videoUrl}
                      </p>
                    )}
                  </div>
                )}

                {/* Streams Table */}
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Danh sách luồng video trực tiếp ({streams.length})
                  </h3>
                  {streams.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 px-4 py-5 text-center text-xs text-slate-500">
                      Không tìm thấy luồng trực tiếp (streams) nào cho video này.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {streams.map((stream, idx) => (
                        <div
                          key={`${stream.itag}-${idx}`}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex flex-wrap items-center justify-between gap-2.5"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="rounded bg-blue-100 dark:bg-blue-950/60 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                                {stream.qualityLabel || 'Stream'}
                              </span>
                              <span className="font-mono text-[11px] text-slate-500">
                                itag={stream.itag ?? '—'}
                              </span>
                            </div>
                            <p className="font-mono text-[10px] truncate text-slate-500 dark:text-slate-400">
                              {stream.url || '—'}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {stream.url && (
                              <button
                                type="button"
                                onClick={() => void copyText(stream.url || '')}
                                className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                                title="Sao chép link gốc"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                            )}
                            <a
                              href={buildViet69DownloadUrl(serverConfig, {
                                video: info.id || targetVideo,
                                itag: stream.itag,
                                threads,
                              })}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 dark:border-emerald-800 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                            >
                              <Download className="h-3 w-3" />
                              Tải
                            </a>
                            <button
                              type="button"
                              disabled={importingItag !== null}
                              onClick={() => void handleImport(stream.itag)}
                              className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-700 px-2.5 py-1 text-[11px] font-medium text-white disabled:opacity-50"
                            >
                              {importingItag === stream.itag ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <CloudUpload className="h-3 w-3" />
                              )}
                              Import
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )
          )}
        </div>
      </aside>
    </div>
  );
}
