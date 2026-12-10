import { useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  Copy,
  ExternalLink,
  Eye,
  Link2,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { useCopyFeedback } from '../../../hooks/useCopyFeedback';
import {
  DEFAULT_VIDEO_URL_TYPE,
  getVideoTypeBadgeClass,
  VIDEO_URL_TYPES,
} from '../videoConstants';
import { useVideoUrlsPanel, type VideoUrlsMode } from './useVideoUrlsPanel';

interface VideoUrlsPanelProps {
  selectedType: string;
  onSelectedTypeChange: (type: string) => void;
  onOpenInspector: (videoId: string) => void;
  onAuthFailure: (message: string) => void;
}

export function VideoUrlsPanel({
  selectedType,
  onSelectedTypeChange,
  onOpenInspector,
  onAuthFailure,
}: VideoUrlsPanelProps) {
  const { copyText } = useCopyFeedback();
  const panel = useVideoUrlsPanel({ selectedType, onAuthFailure });

  const [customTypeInput, setCustomTypeInput] = useState(panel.activeType);
  const [showAddForm, setShowAddForm] = useState(false);
  const [idVideo, setIdVideo] = useState('');
  const [typeVideoUrl, setTypeVideoUrl] = useState<string>(DEFAULT_VIDEO_URL_TYPE);
  const [urlVideo, setUrlVideo] = useState('');
  const [extraData, setExtraData] = useState('');

  const items = panel.pageData?.content ?? [];
  const totalPages = panel.pageData?.totalPages ?? 0;
  const totalElements = panel.pageData?.totalElements ?? items.length;

  const handleSubmitSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idVideo.trim() || !typeVideoUrl.trim() || !urlVideo.trim()) return;
    const ok = await panel.handleSaveUrl({ idVideo, typeVideoUrl, urlVideo, extraData });
    if (ok) {
      setIdVideo('');
      setUrlVideo('');
      setExtraData('');
      setShowAddForm(false);
    }
  };

  const modes: { id: VideoUrlsMode; label: string; hint: string }[] = [
    { id: 'by-type', label: 'Có URL theo Type', hint: 'GET /v1/api/videos/urls/types/{type}' },
    {
      id: 'not-have',
      label: 'Chưa có URL theo Type',
      hint: 'GET /v1/api/videos/urls/types/{type}/NotHave',
    },
    { id: 'by-id', label: 'Tra cứu theo Video ID', hint: 'GET /v1/api/videos/urls/{id}' },
  ];

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex flex-wrap rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-0.5">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                title={m.hint}
                onClick={() => panel.setMode(m.id)}
                className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  panel.mode === m.id
                    ? 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {panel.mode !== 'by-id' && (
              <button
                type="button"
                disabled={panel.loading}
                onClick={() => void panel.loadPagedUrls()}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${panel.loading ? 'animate-spin' : ''}`} />
                Làm mới
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-1.5 text-xs font-medium text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Lưu URL mới
            </button>
          </div>
        </div>

        {panel.mode === 'by-id' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void panel.handleLookupById();
            }}
            className="flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800/80 pt-3"
          >
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={panel.lookupId}
                onChange={(e) => panel.setLookupId(e.target.value)}
                placeholder="Nhập Video ID / Slug cần xem danh sách URL..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!panel.lookupId.trim() || panel.loading}
              className="cursor-pointer rounded-lg bg-slate-900 dark:bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-50"
            >
              {panel.loading ? 'Đang tìm...' : 'Tra cứu URLs'}
            </button>
          </form>
        ) : (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800/80 pt-3">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Loại URL (type):
            </span>
            {VIDEO_URL_TYPES.map((vt) => (
              <button
                key={vt.value}
                type="button"
                onClick={() => {
                  setCustomTypeInput(vt.value);
                  onSelectedTypeChange(vt.value);
                }}
                className={`cursor-pointer rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  panel.activeType === vt.value
                    ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {vt.shortLabel}
              </button>
            ))}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (customTypeInput.trim()) onSelectedTypeChange(customTypeInput.trim());
              }}
              className="flex items-center gap-1.5 ml-auto"
            >
              <input
                type="text"
                value={customTypeInput}
                onChange={(e) => setCustomTypeInput(e.target.value)}
                placeholder="Type tuỳ chỉnh..."
                className="w-48 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-xs font-mono text-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                Áp dụng
              </button>
              <select
                value={panel.limit}
                onChange={(e) => panel.setLimit(Number(e.target.value))}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-xs text-slate-800 dark:text-slate-100"
              >
                <option value={20}>20 / trang</option>
                <option value={50}>50 / trang</option>
                <option value={100}>100 / trang</option>
              </select>
            </form>
          </div>
        )}
      </div>

      {/* Collapsible Add / Save Video URL form */}
      {showAddForm && (
        <form
          onSubmit={(e) => void handleSubmitSave(e)}
          className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Lưu bản ghi Video URL
            </h3>
            <span className="font-mono text-[10px] text-slate-500">
              POST /v1/api/video_sex_remote_gitlab_db_video_url
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={idVideo}
              onChange={(e) => setIdVideo(e.target.value)}
              placeholder="idVideo (slug / ID video) *"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100"
            />
            <div className="flex gap-1.5">
              <select
                value={
                  VIDEO_URL_TYPES.some((t) => t.value === typeVideoUrl)
                    ? typeVideoUrl
                    : '__custom__'
                }
                onChange={(e) => {
                  if (e.target.value !== '__custom__') setTypeVideoUrl(e.target.value);
                }}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-xs text-slate-900 dark:text-slate-100"
              >
                {VIDEO_URL_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.shortLabel}
                  </option>
                ))}
                <option value="__custom__">Tuỳ chỉnh</option>
              </select>
              <input
                type="text"
                required
                value={typeVideoUrl}
                onChange={(e) => setTypeVideoUrl(e.target.value)}
                placeholder="typeVideoUrl *"
                className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>
          <input
            type="text"
            required
            value={urlVideo}
            onChange={(e) => setUrlVideo(e.target.value)}
            placeholder="urlVideo (https://...) *"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={extraData}
              onChange={(e) => setExtraData(e.target.value)}
              placeholder="extraData (tuỳ chọn)"
              className="flex-1 min-w-[200px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={panel.savingUrl}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-50"
            >
              {panel.savingUrl && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Lưu bản ghi
            </button>
          </div>
        </form>
      )}

      {panel.error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3.5 text-xs text-red-700 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{panel.error}</span>
        </div>
      )}

      {/* Results Table */}
      {panel.mode === 'by-id' ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-hidden">
          {panel.lookupResults === null ? (
            <div className="px-6 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              <Link2 className="mx-auto mb-2 h-6 w-6 text-slate-400" />
              Nhập Video ID ở thanh trên để tra cứu tất cả URL đã giải mã của video đó.
            </div>
          ) : panel.lookupResults.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              Không có bản ghi URL nào cho video <strong className="font-mono">{panel.lookupId}</strong>.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {panel.lookupResults.map((row, idx) => (
                <div key={`${row.type}-${idx}`} className="flex flex-wrap items-center justify-between gap-3 p-3.5">
                  <div className="min-w-0 flex-1 space-y-1">
                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${getVideoTypeBadgeClass(
                        row.type
                      )}`}
                    >
                      {row.type || 'UNKNOWN'}
                    </span>
                    <p className="font-mono text-xs break-all text-slate-700 dark:text-slate-300">
                      {row.urlVideo || '—'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {row.urlVideo && (
                      <>
                        <button
                          type="button"
                          onClick={() => void copyText(row.urlVideo || '')}
                          className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                          title="Sao chép URL"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <a
                          href={row.urlVideo}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                          title="Mở URL"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenInspector(panel.lookupId.trim())}
                      className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                      title="Mở chi tiết video"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    {row.type && (
                      <button
                        type="button"
                        disabled={panel.deletingKey === `${panel.lookupId.trim()}::${row.type}`}
                        onClick={() => void panel.handleDeleteUrl(panel.lookupId.trim(), row.type!)}
                        className="cursor-pointer rounded-lg border border-red-200 dark:border-red-900/60 p-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 disabled:opacity-50"
                        title="Xoá URL theo type"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-[11px] text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Video ID</th>
                  <th className="px-4 py-2.5 font-semibold">Type</th>
                  <th className="px-4 py-2.5 font-semibold">URL Video</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                      {panel.loading ? 'Đang tải dữ liệu...' : 'Không có bản ghi nào.'}
                    </td>
                  </tr>
                ) : (
                  items.map((row, idx) => {
                    const rowId = row.id || '';
                    const rowType = row.type || panel.activeType;
                    const key = `${rowId}::${rowType}::${idx}`;
                    return (
                      <tr key={key} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                        <td className="px-4 py-2.5 font-mono text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => rowId && onOpenInspector(rowId)}
                            className="cursor-pointer hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
                          >
                            {rowId || '—'}
                          </button>
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          <span
                            className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium ${getVideoTypeBadgeClass(
                              row.type
                            )}`}
                          >
                            {row.type || (panel.mode === 'not-have' ? `Thiếu ${panel.activeType}` : '—')}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[11px] text-slate-600 dark:text-slate-300 max-w-md truncate">
                          {row.urlVideo || '—'}
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap text-right">
                          <div className="inline-flex items-center gap-1">
                            {row.urlVideo && (
                              <button
                                type="button"
                                onClick={() => void copyText(row.urlVideo || '')}
                                className="cursor-pointer rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                                title="Sao chép URL"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {rowId && (
                              <button
                                type="button"
                                onClick={() => onOpenInspector(rowId)}
                                className="cursor-pointer rounded p-1 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                                title="Mở chi tiết video"
                              >
                                <Eye className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {panel.mode === 'not-have' && rowId && (
                              <button
                                type="button"
                                disabled={panel.backfillingId === rowId}
                                onClick={() => void panel.handleBackfillViet69(rowId)}
                                className="cursor-pointer inline-flex items-center gap-1 rounded-md bg-emerald-600 hover:bg-emerald-700 px-2 py-1 text-[10px] font-medium text-white disabled:opacity-50"
                                title="Import / Backfill HLS từ Viet69"
                              >
                                {panel.backfillingId === rowId ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  <CloudUpload className="h-3 w-3" />
                                )}
                                Backfill
                              </button>
                            )}
                            {panel.mode === 'by-type' && rowId && row.type && (
                              <button
                                type="button"
                                disabled={panel.deletingKey === `${rowId}::${row.type}`}
                                onClick={() => void panel.handleDeleteUrl(rowId, row.type!)}
                                className="cursor-pointer rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-50"
                                title="Xoá URL theo type"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400">
            <span>
              Tổng <strong className="font-mono text-slate-900 dark:text-slate-100">{totalElements.toLocaleString('vi-VN')}</strong> bản ghi
              {totalPages > 0 && (
                <> · Trang <strong className="font-mono text-slate-900 dark:text-slate-100">{panel.page + 1}</strong> / {totalPages}</>
              )}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={panel.page <= 0 || panel.loading}
                onClick={() => panel.setPage((p) => Math.max(0, p - 1))}
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Trước
              </button>
              <button
                type="button"
                disabled={
                  panel.loading ||
                  (totalPages > 0 ? panel.page + 1 >= totalPages : items.length < panel.limit)
                }
                onClick={() => panel.setPage((p) => p + 1)}
                className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
              >
                Sau
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
