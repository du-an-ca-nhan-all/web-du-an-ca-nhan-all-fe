import {
  AlertCircle,
  CloudUpload,
  Copy,
  ExternalLink,
  ImageOff,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import type { VideoSexRemoteGitlabServiceModel } from '../../../api/generated/data-contracts';
import { useCopyFeedback } from '../../../hooks/useCopyFeedback';
import { useEscapeKey } from '../../../hooks/useEscapeKey';
import { formatDateTime, formatFileSize } from '../../../utils/format';
import {
  DEFAULT_VIDEO_URL_TYPE,
  getVideoTypeBadgeClass,
  VIDEO_URL_TYPES,
} from '../videoConstants';
import { useVideoInspector } from './useVideoInspector';

interface VideoInspectorDrawerProps {
  videoId: string | null;
  initialVideo?: VideoSexRemoteGitlabServiceModel | null;
  onClose: () => void;
  onChanged: () => void;
  onAuthFailure: (message: string) => void;
}

export function VideoInspectorDrawer({
  videoId,
  initialVideo,
  onClose,
  onChanged,
  onAuthFailure,
}: VideoInspectorDrawerProps) {
  useEscapeKey(Boolean(videoId), onClose);
  const { copyText } = useCopyFeedback();

  const inspector = useVideoInspector({
    videoId,
    initialVideo,
    onChanged,
    onDeletedEntireVideo: onClose,
    onAuthFailure,
  });

  if (!videoId) return null;
  const detail = inspector.detail;
  const hasCustomM3u8 = inspector.urls.some(
    (u) => u.type === DEFAULT_VIDEO_URL_TYPE
  );

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-950/45 dark:bg-black/65"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-inspector-title"
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-2xl flex-col border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="min-w-0">
            <h2
              id="video-inspector-title"
              className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 truncate"
            >
              {detail?.title || videoId}
            </h2>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <span className="truncate">{videoId}</span>
              <button
                type="button"
                onClick={() => void copyText(videoId)}
                className="cursor-pointer rounded p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Sao chép ID"
              >
                <Copy className="h-3 w-3" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void inspector.loadDetailAndUrls()}
              disabled={inspector.loading}
              className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
              title="Tải lại chi tiết & URLs"
            >
              <RefreshCw className={`h-4 w-4 ${inspector.loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng chi tiết video"
              className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {inspector.error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{inspector.error}</span>
            </div>
          )}

          {/* Query Params for GET /v1/api/video_sex_remote_gitlab_db/{id} */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 px-3.5 py-2.5 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={inspector.findSubVideo}
                onChange={(e) => inspector.setFindSubVideo(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              <span>findSubVideo</span>
            </label>
            <select
              value={inspector.requireVideoType}
              onChange={(e) => inspector.setRequireVideoType(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-800 dark:text-slate-100"
            >
              <option value="">requireVideoType: Mặc định</option>
              {VIDEO_URL_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.value}
                </option>
              ))}
            </select>
            {!hasCustomM3u8 && (
              <button
                type="button"
                disabled={inspector.importingBackfill}
                onClick={() => void inspector.handleViet69Backfill()}
                className="cursor-pointer ml-auto inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1 text-xs font-medium text-white disabled:opacity-50"
              >
                {inspector.importingBackfill ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CloudUpload className="h-3.5 w-3.5" />
                )}
                Backfill HLS Viet69
              </button>
            )}
          </div>

          {inspector.backfillResult && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/25 p-3 text-xs space-y-1">
              <p className="font-semibold text-emerald-800 dark:text-emerald-300">
                Kết quả Import ({inspector.backfillResult.status})
              </p>
              {inspector.backfillResult.message && (
                <p className="text-emerald-700 dark:text-emerald-400">
                  {inspector.backfillResult.message}
                </p>
              )}
              <div className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-slate-600 dark:text-slate-300">
                {inspector.backfillResult.repository && (
                  <span>Repo: {inspector.backfillResult.repository}</span>
                )}
                {inspector.backfillResult.segmentCount !== undefined && (
                  <span>Segments: {inspector.backfillResult.segmentCount}</span>
                )}
                {inspector.backfillResult.videoSizeBytes !== undefined && (
                  <span>Size: {formatFileSize(inspector.backfillResult.videoSizeBytes)}</span>
                )}
              </div>
            </div>
          )}

          {/* Metadata & Thumbnail Update */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            <div className="sm:col-span-2 aspect-video overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
              {inspector.imageUrlInput || detail?.imageUrl ? (
                <img
                  src={inspector.imageUrlInput || detail?.imageUrl}
                  alt={detail?.title || videoId}
                  className="h-full w-full object-cover"
                />
              ) : (
                <ImageOff className="h-7 w-7 text-slate-400" />
              )}
            </div>
            <div className="sm:col-span-3 space-y-2 text-xs">
              <p className="text-slate-600 dark:text-slate-400">
                Ngày tạo:{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {formatDateTime(detail?.dateCreate)}
                </strong>
              </p>
              {detail?.describe && (
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {detail.describe}
                </p>
              )}
              {detail?.m3u8Url && (
                <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-2 font-mono text-[11px] break-all text-slate-700 dark:text-slate-300 flex items-start justify-between gap-2">
                  <span>
                    <span className="text-slate-400">m3u8Url: </span>
                    {detail.m3u8Url}
                  </span>
                  <button
                    type="button"
                    onClick={() => void copyText(detail.m3u8Url || '')}
                    className="cursor-pointer shrink-0 rounded p-0.5 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
                    title="Sao chép m3u8Url"
                  >
                    <Copy className="h-3 w-3" />
                  </button>
                </div>
              )}
              {(detail?.videoTypes?.length ?? 0) > 0 && (
                <div className="space-y-1 pt-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    Sub Video Types ({detail!.videoTypes!.length})
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {detail!.videoTypes!.map((vt, idx) => (
                      <span
                        key={`${vt.videoTypeId || vt.name}-${idx}`}
                        className="rounded border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/40 px-2 py-0.5 font-mono text-[10px] text-blue-700 dark:text-blue-300"
                        title={vt.nameUrl || vt.nameEncode || undefined}
                      >
                        {vt.name || vt.videoTypeId || 'SubType'}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {(detail?.categoryes?.length ?? 0) > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {detail!.categoryes!.map((cat) => (
                    <span
                      key={cat.categoryId}
                      className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] text-slate-700 dark:text-slate-300"
                    >
                      {cat.name || cat.categoryId}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* PATCH /v1/api/video_sex_remote_gitlab_db/image_url */}
          <form
            onSubmit={(e) => void inspector.handleUpdateImageUrl(e)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-2"
          >
            <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
              Cập nhật Image URL{' '}
              <span className="font-mono font-normal text-[11px] text-slate-400">
                PATCH /v1/api/video_sex_remote_gitlab_db/image_url
              </span>
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                required
                value={inspector.imageUrlInput}
                onChange={(e) => inspector.setImageUrlInput(e.target.value)}
                placeholder="https://..."
                className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={inspector.savingImage || !inspector.imageUrlInput.trim()}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
              >
                {inspector.savingImage ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                Lưu ảnh
              </button>
            </div>
          </form>

          {/* Decoded URLs list + Delete by type */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Danh sách Video URLs ({inspector.urls.length})
              </h3>
              <span className="font-mono text-[10px] text-slate-400">
                GET /v1/api/videos/urls/&#123;id&#125;
              </span>
            </div>

            {inspector.urls.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 px-4 py-5 text-center text-xs text-slate-500 dark:text-slate-400">
                Video này chưa có bản ghi URL nào.
              </p>
            ) : (
              <div className="space-y-2">
                {inspector.urls.map((item, idx) => {
                  const typeKey = item.type || `unknown-${idx}`;
                  const isConfirming = inspector.confirmDeleteType === typeKey;
                  const isLast = inspector.urls.length <= 1;
                  return (
                    <div
                      key={`${typeKey}-${idx}`}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium ${getVideoTypeBadgeClass(
                            item.type
                          )}`}
                        >
                          {item.type || 'UNKNOWN'}
                        </span>
                        <div className="flex items-center gap-1">
                          {item.urlVideo && (
                            <>
                              <button
                                type="button"
                                onClick={() => void copyText(item.urlVideo || '')}
                                className="cursor-pointer rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                                title="Sao chép URL"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                              <a
                                href={item.urlVideo}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                                title="Mở URL"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                            </>
                          )}
                          {item.type && !isConfirming && (
                            <button
                              type="button"
                              onClick={() => inspector.setConfirmDeleteType(item.type || null)}
                              className="cursor-pointer rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                              title="Xoá URL theo type"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="font-mono text-[11px] break-all text-slate-700 dark:text-slate-300">
                        {item.urlVideo || '—'}
                      </p>

                      {isConfirming && item.type && (
                        <div className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-2.5 text-xs space-y-2">
                          <p className="text-red-800 dark:text-red-300">
                            {isLast
                              ? `Cảnh báo: ${item.type} là URL duy nhất. Xoá sẽ xoá vĩnh viễn toàn bộ video "${videoId}" và liên kết category!`
                              : `Xác nhận xoá URL type "${item.type}" của video này?`}
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={inspector.deletingType === item.type}
                              onClick={() => void inspector.handleDeleteByType(item.type!)}
                              className="cursor-pointer rounded-md bg-red-600 hover:bg-red-700 px-2.5 py-1 text-[11px] font-medium text-white disabled:opacity-50"
                            >
                              {inspector.deletingType === item.type ? 'Đang xoá...' : 'Xác nhận xoá'}
                            </button>
                            <button
                              type="button"
                              onClick={() => inspector.setConfirmDeleteType(null)}
                              className="cursor-pointer rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-[11px] text-slate-700 dark:text-slate-300"
                            >
                              Hủy
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Add / Save Video URL form */}
          <form
            onSubmit={(e) => void inspector.handleSaveVideoUrl(e)}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-3.5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Thêm / Lưu Video URL mới
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                POST /v1/api/video_sex_remote_gitlab_db_video_url
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={
                  VIDEO_URL_TYPES.some((t) => t.value === inspector.newUrlType)
                    ? inspector.newUrlType
                    : '__custom__'
                }
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    inspector.setNewUrlType(e.target.value);
                  }
                }}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-100"
              >
                {VIDEO_URL_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.value}
                  </option>
                ))}
                <option value="__custom__">Type tuỳ chỉnh...</option>
              </select>
              <input
                type="text"
                required
                value={inspector.newUrlType}
                onChange={(e) => inspector.setNewUrlType(e.target.value)}
                placeholder="typeVideoUrl"
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-mono text-slate-800 dark:text-slate-100"
              />
            </div>

            <input
              type="text"
              required
              value={inspector.newUrlValue}
              onChange={(e) => inspector.setNewUrlValue(e.target.value)}
              placeholder="URL video (https://.../index.m3u8 hoặc link Google Blogger...)"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-800 dark:text-slate-100"
            />
            <input
              type="text"
              value={inspector.newUrlExtra}
              onChange={(e) => inspector.setNewUrlExtra(e.target.value)}
              placeholder="extraData (tuỳ chọn)"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={inspector.savingUrl || !inspector.newUrlValue.trim()}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-50"
            >
              {inspector.savingUrl ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Plus className="h-3.5 w-3.5" />
              )}
              Lưu URL
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
