import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  Compass,
  Download,
  ExternalLink,
  Eye,
  ImageOff,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import type {
  Viet69PageResponse,
  Viet69SlugStatusResponse,
} from '../../../api/generated/data-contracts';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { Viet69DownloadCard } from './Viet69DownloadCard';
import { Viet69VideoDrawer } from './Viet69VideoDrawer';

interface Viet69ExplorerPanelProps {
  onOpenDbInspector: (videoId: string) => void;
  onImported: () => void;
  onAuthFailure: (message: string) => void;
}

export function Viet69ExplorerPanel({
  onOpenDbInspector,
  onImported,
  onAuthFailure,
}: Viet69ExplorerPanelProps) {
  const { serverConfig } = useAuth();
  const client = useBackendClient();
  const { notify } = useToast();

  const [page, setPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [pageData, setPageData] = useState<Viet69PageResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [directQuery, setDirectQuery] = useState('');
  const [drawerVideo, setDrawerVideo] = useState<string | null>(null);
  const [showDownloader, setShowDownloader] = useState(false);

  const [slugStatuses, setSlugStatuses] = useState<Record<string, Viet69SlugStatusResponse>>({});
  const [checkingSlug, setCheckingSlug] = useState<string | null>(null);
  const [importingSlug, setImportingSlug] = useState<string | null>(null);

  const loadPage = useCallback(
    async (targetPage: number) => {
      setLoading(true);
      setError(null);
      try {
        const res = await executeApi(
          client.v1.getVideosByPage({ page: targetPage }),
          serverConfig.useProxy
        );
        setPageData(res ?? null);
      } catch (err) {
        if (err instanceof ApiClientError) {
          if (err.isAuthFailure) onAuthFailure(err.message);
          setError(err.message);
        } else {
          setError('Không thể tải danh sách video từ trang Viet69.');
        }
      } finally {
        setLoading(false);
      }
    },
    [client, serverConfig.useProxy, onAuthFailure]
  );

  useEffect(() => {
    setPageInput(String(page));
    void loadPage(page);
  }, [page, loadPage]);

  const handleCheckSlug = async (slug: string) => {
    setCheckingSlug(slug);
    try {
      const res = await executeApi(
        client.v1.getSlugStatus({ slug }),
        serverConfig.useProxy
      );
      if (res) {
        setSlugStatuses((prev) => ({ ...prev, [slug]: res }));
      }
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Kiểm tra trạng thái slug thất bại',
        description: err instanceof Error ? err.message : 'Vui lòng thử lại.',
      });
    } finally {
      setCheckingSlug(null);
    }
  };

  const handleQuickImport = async (slug: string) => {
    setImportingSlug(slug);
    try {
      const res = await executeApi(
        client.v1.importFromViet69({ slug, threads: 3 }),
        serverConfig.useProxy
      );
      notify({
        tone: 'success',
        title: `Import ${res?.status || 'Thành công'}`,
        description: res?.message || `Đã import "${slug}" sang GitHub HLS.`,
      });
      onImported();
      await handleCheckSlug(slug);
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

  const videos = pageData?.videos ?? [];

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (directQuery.trim()) setDrawerVideo(directQuery.trim());
            }}
            className="flex flex-1 min-w-[260px] items-center gap-2"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={directQuery}
                onChange={(e) => setDirectQuery(e.target.value)}
                placeholder="Nhập URL đầy đủ hoặc slug Viet69 để phân tích & xem luồng tải..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!directQuery.trim()}
              className="cursor-pointer rounded-lg bg-slate-900 dark:bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-50 whitespace-nowrap"
            >
              Phân tích video
            </button>
          </form>

          <button
            type="button"
            onClick={() => setShowDownloader((prev) => !prev)}
            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              showDownloader
                ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            Trình tải trực tiếp
          </button>
        </div>

        {/* Page Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 dark:border-slate-800/80 pt-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-medium text-slate-600 dark:text-slate-400">Trang Viet69:</span>
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const parsed = Math.max(1, Number(pageInput) || 1);
                setPage(parsed);
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="number"
                min={1}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-center font-mono text-xs text-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Đi tới
              </button>
            </form>
            <button
              type="button"
              disabled={loading}
              onClick={() => setPage((p) => p + 1)}
              className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => void loadPage(page)}
              className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              Tải lại
            </button>
          </div>

          {pageData && (
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>
                Tìm thấy <strong className="font-mono text-slate-900 dark:text-slate-100">{pageData.total ?? videos.length}</strong> video
              </span>
              {pageData.pageUrl && (
                <a
                  href={pageData.pageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <ExternalLink className="h-3 w-3" />
                  Nguồn
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {showDownloader && <Viet69DownloadCard />}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3.5 text-xs text-red-700 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading && videos.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]"
            />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-6 py-12 text-center">
          <Compass className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            Không có video trên trang #{page}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((item, idx) => {
            const slug = item.id || item.url || `item-${idx}`;
            const status = slugStatuses[slug];
            return (
              <div
                key={slug}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] hover:border-blue-300 dark:hover:border-blue-800 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setDrawerVideo(item.url || item.id || '')}
                  className="cursor-pointer relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-900 text-left"
                >
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title || slug}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <ImageOff className="h-7 w-7" />
                    </div>
                  )}
                  {status?.hasCustomDomainM3u8 && (
                    <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded bg-emerald-600/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      <CheckCircle2 className="h-3 w-3" />
                      Đã có HLS
                    </span>
                  )}
                </button>

                <div className="flex flex-1 flex-col p-3.5 space-y-2">
                  <button
                    type="button"
                    onClick={() => setDrawerVideo(item.url || item.id || '')}
                    className="cursor-pointer text-left text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    {item.title || slug}
                  </button>
                  <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {item.id || '—'}
                  </p>

                  {status && (
                    <div className="flex flex-wrap gap-1 text-[10px]">
                      <span
                        className={`rounded px-1.5 py-0.5 font-medium ${
                          status.existsInDatabase
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                      >
                        {status.existsInDatabase ? 'Có DB' : 'Chưa DB'}
                      </span>
                      {status.queued && (
                        <span className="rounded bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 px-1.5 py-0.5 font-medium">
                          Queued
                        </span>
                      )}
                      {status.inCooldown && (
                        <span className="rounded bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300 px-1.5 py-0.5 font-medium">
                          Cooldown
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-auto pt-2.5 flex items-center justify-between gap-1.5 border-t border-slate-100 dark:border-slate-800/80">
                    <button
                      type="button"
                      onClick={() => setDrawerVideo(item.url || item.id || '')}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Eye className="h-3 w-3" />
                      Streams
                    </button>
                    <button
                      type="button"
                      disabled={checkingSlug === slug}
                      onClick={() => void handleCheckSlug(slug)}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
                      title="Kiểm tra trạng thái trong DB/Queue/Cooldown"
                    >
                      {checkingSlug === slug ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <ShieldCheck className="h-3 w-3" />
                      )}
                      Status
                    </button>
                    <button
                      type="button"
                      disabled={importingSlug === slug}
                      onClick={() => void handleQuickImport(slug)}
                      className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-blue-600 hover:bg-blue-700 px-2.5 py-1 text-[11px] font-medium text-white disabled:opacity-50"
                    >
                      {importingSlug === slug ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <CloudUpload className="h-3 w-3" />
                      )}
                      Import
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Viet69VideoDrawer
        targetVideo={drawerVideo}
        onClose={() => setDrawerVideo(null)}
        onOpenDbInspector={onOpenDbInspector}
        onImported={onImported}
        onAuthFailure={onAuthFailure}
      />
    </div>
  );
}
