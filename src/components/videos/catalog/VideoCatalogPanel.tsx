import { AlertCircle, ChevronLeft, ChevronRight, Copy, Eye, Film, ImageOff } from 'lucide-react';
import type {
  CategoryServiceModel,
  VideoSexRemoteGitlabServiceModel,
} from '../../../api/generated/data-contracts';
import { useCopyFeedback } from '../../../hooks/useCopyFeedback';
import { formatDateTime } from '../../../utils/format';
import { useVideoCatalog } from './useVideoCatalog';
import { VideoCatalogToolbar } from './VideoCatalogToolbar';

interface VideoCatalogPanelProps {
  categories: CategoryServiceModel[];
  selectedCategory: string;
  selectedType: string;
  refreshTrigger: number;
  onCategoryChange: (category: string) => void;
  onTypeChange: (type: string) => void;
  onTotalChange: (total: number) => void;
  onOpenInspector: (videoId: string, initial?: VideoSexRemoteGitlabServiceModel | null) => void;
  onOpenCreateModal: () => void;
  onAuthFailure: (message: string) => void;
}

export function VideoCatalogPanel({
  categories,
  selectedCategory,
  selectedType,
  refreshTrigger,
  onCategoryChange,
  onTypeChange,
  onTotalChange,
  onOpenInspector,
  onOpenCreateModal,
  onAuthFailure,
}: VideoCatalogPanelProps) {
  const { copyText } = useCopyFeedback();

  const catalog = useVideoCatalog({
    selectedCategory,
    selectedType,
    refreshTrigger,
    onTotalChange,
    onOpenInspector,
    onAuthFailure,
  });

  // Trigger reload when parent increments refreshTrigger (e.g. after create/delete)
  const items = catalog.pageData?.content ?? [];
  const totalPages = catalog.pageData?.totalPages ?? 0;
  const totalElements = catalog.pageData?.totalElements ?? items.length;

  return (
    <div className="space-y-4" data-refresh-key={refreshTrigger}>
      <VideoCatalogToolbar
        categories={categories}
        selectedCategory={selectedCategory}
        selectedType={selectedType}
        limit={catalog.limit}
        loading={catalog.loading}
        randomLoading={catalog.randomLoading}
        checkingExists={catalog.checkingExists}
        existsResult={catalog.existsResult}
        onCategoryChange={onCategoryChange}
        onTypeChange={onTypeChange}
        onLimitChange={catalog.setLimit}
        onRefresh={() => void catalog.loadVideos()}
        onRandomVideo={() => void catalog.handleFetchRandom()}
        onOpenCreateModal={onOpenCreateModal}
        onCheckExists={(id) => void catalog.handleCheckExists(id)}
        onDismissExists={() => catalog.setExistsResult(null)}
        onOpenById={(id) => onOpenInspector(id, null)}
      />

      {catalog.error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3.5 text-xs text-red-800 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{catalog.error}</span>
        </div>
      )}

      {catalog.loading && items.length === 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 animate-pulse rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]"
            />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0F172A] px-6 py-12 text-center">
          <Film className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            Không có video nào khớp bộ lọc
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Thử bỏ lọc category / requireVideoType hoặc tạo / import video mới từ Viet69.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((video) => {
            const videoId = video.id || '';
            return (
              <div
                key={videoId}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] hover:border-blue-300 dark:hover:border-blue-800 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onOpenInspector(videoId, video)}
                  className="cursor-pointer relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-900 text-left"
                >
                  {video.imageUrl ? (
                    <img
                      src={video.imageUrl}
                      alt={video.title || videoId}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-400">
                      <ImageOff className="h-7 w-7" />
                    </div>
                  )}
                  {video.m3u8Url && (
                    <span className="absolute right-2 top-2 rounded bg-emerald-600/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                      M3U8
                    </span>
                  )}
                </button>

                <div className="flex flex-1 flex-col p-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenInspector(videoId, video)}
                    className="cursor-pointer text-left text-sm font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    {video.title || '(Chưa có tiêu đề)'}
                  </button>

                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    <span className="truncate">{videoId}</span>
                    <button
                      type="button"
                      onClick={() => void copyText(videoId, `vid-${videoId}`)}
                      title="Sao chép Video ID"
                      className="cursor-pointer shrink-0 rounded p-0.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                  </div>

                  {(video.categoryes?.length ?? 0) > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {video.categoryes!.slice(0, 4).map((cat) => (
                        <button
                          key={cat.categoryId}
                          type="button"
                          onClick={() => onCategoryChange(cat.categoryId || '')}
                          className="cursor-pointer rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300 hover:bg-blue-100 hover:text-blue-700 dark:hover:bg-blue-950/60 dark:hover:text-blue-300"
                        >
                          {cat.name || cat.categoryId}
                        </button>
                      ))}
                      {video.categoryes!.length > 4 && (
                        <span className="text-[10px] text-slate-400">
                          +{video.categoryes!.length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-auto pt-3 flex items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{formatDateTime(video.dateCreate)}</span>
                    <button
                      type="button"
                      onClick={() => onOpenInspector(videoId, video)}
                      className="cursor-pointer inline-flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Chi tiết
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400">
        <span>
          Tổng <strong className="font-mono text-slate-900 dark:text-slate-100">{totalElements.toLocaleString('vi-VN')}</strong> video
          {totalPages > 0 && (
            <> · Trang <strong className="font-mono text-slate-900 dark:text-slate-100">{catalog.page + 1}</strong> / {totalPages}</>
          )}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={catalog.page <= 0 || catalog.loading}
            onClick={() => catalog.setPage((p) => Math.max(0, p - 1))}
            className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Trước
          </button>
          <button
            type="button"
            disabled={catalog.loading || (totalPages > 0 ? catalog.page + 1 >= totalPages : items.length < catalog.limit)}
            onClick={() => catalog.setPage((p) => p + 1)}
            className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-medium hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
          >
            Sau
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
