import { Activity, Film, FolderKanban, ListOrdered } from 'lucide-react';
import type { Viet69PageCrawlStatusResponse } from '../../../api/generated/data-contracts';
import type { VideosSubTab } from '../../../utils/router';

interface VideosOverviewStripProps {
  activeTab: VideosSubTab;
  totalVideos: number | null;
  categoriesCount: number;
  crawlStatus: Viet69PageCrawlStatusResponse | null;
  onSelectTab: (tab: VideosSubTab) => void;
}

const ACTIVE_CARD_CLASS =
  'border-blue-300 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20';
const IDLE_CARD_CLASS =
  'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] hover:border-slate-300 dark:hover:border-slate-700';

export function VideosOverviewStrip({
  activeTab,
  totalVideos,
  categoriesCount,
  crawlStatus,
  onSelectTab,
}: VideosOverviewStripProps) {
  const queueSize = crawlStatus?.queueSize ?? 0;
  const cooldownCount = crawlStatus?.cooldownCount ?? 0;
  const nextPage = crawlStatus?.nextPage;
  const isJobActive = Boolean(
    crawlStatus?.crawlState?.running || crawlStatus?.importState?.running
  );

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <button
        type="button"
        onClick={() => onSelectTab('catalog')}
        className={`cursor-pointer text-left rounded-xl border p-3.5 transition-all duration-150 ${
          activeTab === 'catalog' ? ACTIVE_CARD_CLASS : IDLE_CARD_CLASS
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Kho Video
          </span>
          <Film className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {totalVideos !== null ? totalVideos.toLocaleString('vi-VN') : '—'}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">bản ghi</span>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('categories')}
        className={`cursor-pointer text-left rounded-xl border p-3.5 transition-all duration-150 ${
          activeTab === 'categories' ? ACTIVE_CARD_CLASS : IDLE_CARD_CLASS
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Danh mục Category
          </span>
          <FolderKanban className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {categoriesCount}
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">thể loại</span>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('viet69-pipeline')}
        className={`cursor-pointer text-left rounded-xl border p-3.5 transition-all duration-150 ${
          activeTab === 'viet69-pipeline' ? ACTIVE_CARD_CLASS : IDLE_CARD_CLASS
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Viet69 Queue
          </span>
          <ListOrdered className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {crawlStatus ? queueSize : '—'}
          </span>
          {nextPage !== undefined && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Page #{nextPage}
            </span>
          )}
        </div>
      </button>

      <button
        type="button"
        onClick={() => onSelectTab('viet69-pipeline')}
        className={`cursor-pointer text-left rounded-xl border p-3.5 transition-all duration-150 ${
          activeTab === 'viet69-pipeline' ? ACTIVE_CARD_CLASS : IDLE_CARD_CLASS
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Pipeline & Cooldown
          </span>
          <Activity
            className={`h-3.5 w-3.5 ${
              isJobActive ? 'text-emerald-500 animate-pulse' : 'text-slate-400'
            }`}
          />
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
            {crawlStatus ? cooldownCount : '—'}
          </span>
          {crawlStatus ? (
            isJobActive ? (
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                Đang chạy
              </span>
            ) : crawlStatus.enabled ? (
              crawlStatus.restingBetweenCycles ? (
                <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                  Nghỉ chu kỳ
                </span>
              ) : (
                <span className="text-[11px] text-blue-600 dark:text-blue-400">
                  {crawlStatus.storageMode || 'Sẵn sàng'}
                </span>
              )
            ) : (
              <span className="text-[11px] text-amber-600 dark:text-amber-400">Đã tắt job</span>
            )
          ) : (
            <span className="text-[11px] text-slate-400">Chưa tải</span>
          )}
        </div>
      </button>
    </div>
  );
}
