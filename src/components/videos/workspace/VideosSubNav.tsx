import { Activity, Compass, Eye, EyeOff, Film, FolderKanban, Link2, Settings } from 'lucide-react';
import { buildAppUrl, isModifiedLinkEvent, type VideosSubTab } from '../../../utils/router';
import { useVideosSettings } from '../settings/VideosSettingsContext';

interface VideosSubNavProps {
  activeTab: VideosSubTab;
  categoriesCount: number;
  queueSize?: number;
  cooldownCount?: number;
  onSelectTab: (tab: VideosSubTab) => void;
}

export function VideosSubNav({
  activeTab,
  categoriesCount,
  queueSize,
  cooldownCount,
  onSelectTab,
}: VideosSubNavProps) {
  const { settings, toggleImageDisplayMode } = useVideosSettings();
  const isFakeMode = settings.imageDisplayMode === 'fake';

  const tabs = [
    {
      id: 'catalog',
      label: 'Kho video',
      icon: Film,
    },
    {
      id: 'urls',
      label: 'Video URLs',
      icon: Link2,
    },
    {
      id: 'categories',
      label: 'Danh mục',
      icon: FolderKanban,
      count: categoriesCount,
    },
    {
      id: 'viet69-explorer',
      label: 'Viet69 Explorer',
      icon: Compass,
    },
    {
      id: 'viet69-pipeline',
      label: 'Import & Crawl Job',
      icon: Activity,
      count:
        queueSize !== undefined || cooldownCount !== undefined
          ? (queueSize ?? 0) + (cooldownCount ?? 0)
          : undefined,
    },
    {
      id: 'settings',
      label: 'Cài đặt',
      icon: Settings,
    },
  ] as const;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800">
      <nav
        aria-label="Phân mục Videos Manage và Viet69"
        className="-mb-px flex items-center gap-1 overflow-x-auto"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          const href = buildAppUrl({ moduleId: 'videos-manage', videosTab: tab.id });
          const badgeCount = 'count' in tab ? tab.count : undefined;
          return (
            <a
              key={tab.id}
              href={href}
              aria-current={active ? 'page' : undefined}
              onClick={(e) => {
                if (isModifiedLinkEvent(e)) return;
                e.preventDefault();
                onSelectTab(tab.id);
              }}
              className={`cursor-pointer inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              {badgeCount !== undefined && (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                    active
                      ? 'bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {badgeCount}
                </span>
              )}
            </a>
          );
        })}
      </nav>

      <button
        type="button"
        onClick={toggleImageDisplayMode}
        title="Chuyển nhanh giữa hiển thị ảnh gốc của video và ảnh fake"
        className={`cursor-pointer mb-1.5 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
          isFakeMode
            ? 'border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-950/60'
            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
        }`}
      >
        {isFakeMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        <span>{isFakeMode ? 'Ảnh: Fake' : 'Ảnh: Gốc'}</span>
      </button>
    </div>
  );
}
