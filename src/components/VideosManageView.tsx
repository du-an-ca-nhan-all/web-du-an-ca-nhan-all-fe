import { useCallback, useState } from 'react';
import type { VideoSexRemoteGitlabServiceModel } from '../api/generated/data-contracts';
import { CreateVideoModal } from './videos/catalog/CreateVideoModal';
import { VideoCatalogPanel } from './videos/catalog/VideoCatalogPanel';
import { CategoriesPanel } from './videos/categories/CategoriesPanel';
import { VideoInspectorDrawer } from './videos/inspector/VideoInspectorDrawer';
import { Viet69PipelinePanel } from './videos/pipeline/Viet69PipelinePanel';
import { VideosSettingsProvider } from './videos/settings/VideosSettingsContext';
import { VideosSettingsPanel } from './videos/settings/VideosSettingsPanel';
import { VideoUrlsPanel } from './videos/urls/VideoUrlsPanel';
import { Viet69ExplorerPanel } from './videos/viet69/Viet69ExplorerPanel';
import { useVideosWorkspaceData } from './videos/workspace/useVideosWorkspaceData';
import { useVideosWorkspaceRoute } from './videos/workspace/useVideosWorkspaceRoute';
import { VideosOverviewStrip } from './videos/workspace/VideosOverviewStrip';
import { VideosSubNav } from './videos/workspace/VideosSubNav';

interface VideosManageViewProps {
  onAuthFailure: (message: string) => void;
}

export function VideosManageView({ onAuthFailure }: VideosManageViewProps) {
  const {
    activeTab,
    selectedCategory,
    selectedType,
    setActiveTab,
    setCatalogFilters,
    setUrlsType,
    jumpToCategoryVideos,
  } = useVideosWorkspaceRoute();

  const {
    categories,
    categoriesLoading,
    categoriesError,
    loadCategories,
    crawlStatus,
    crawlStatusLoading,
    crawlStatusError,
    loadCrawlStatus,
    totalVideos,
    setTotalVideos,
  } = useVideosWorkspaceData({ onAuthFailure });

  const [inspectorTarget, setInspectorTarget] = useState<{
    id: string;
    initial?: VideoSexRemoteGitlabServiceModel | null;
  } | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [catalogRefreshSeq, setCatalogRefreshSeq] = useState(0);

  const triggerCatalogRefresh = useCallback(() => {
    setCatalogRefreshSeq((seq) => seq + 1);
  }, []);

  const handleOpenInspector = useCallback(
    (videoId: string, initial?: VideoSexRemoteGitlabServiceModel | null) => {
      if (!videoId.trim()) return;
      setInspectorTarget({ id: videoId.trim(), initial: initial ?? null });
    },
    []
  );

  const handleVideoImportedOrMutated = useCallback(() => {
    triggerCatalogRefresh();
    void loadCategories();
    void loadCrawlStatus();
  }, [triggerCatalogRefresh, loadCategories, loadCrawlStatus]);

  return (
    <VideosSettingsProvider>
    <div className="space-y-5">
      <VideosOverviewStrip
        activeTab={activeTab}
        totalVideos={totalVideos}
        categoriesCount={categories.length}
        crawlStatus={crawlStatus}
        onSelectTab={setActiveTab}
      />

      <VideosSubNav
        activeTab={activeTab}
        categoriesCount={categories.length}
        queueSize={crawlStatus?.queueSize}
        cooldownCount={crawlStatus?.cooldownCount}
        onSelectTab={setActiveTab}
      />

      {activeTab === 'catalog' && (
        <VideoCatalogPanel
          categories={categories}
          selectedCategory={selectedCategory}
          selectedType={selectedType}
          refreshTrigger={catalogRefreshSeq}
          onCategoryChange={(category) => setCatalogFilters({ category })}
          onTypeChange={(type) => setCatalogFilters({ type })}
          onTotalChange={setTotalVideos}
          onOpenInspector={handleOpenInspector}
          onOpenCreateModal={() => setCreateModalOpen(true)}
          onAuthFailure={onAuthFailure}
        />
      )}

      {activeTab === 'urls' && (
        <VideoUrlsPanel
          selectedType={selectedType}
          onSelectedTypeChange={setUrlsType}
          onOpenInspector={(id) => handleOpenInspector(id, null)}
          onAuthFailure={onAuthFailure}
        />
      )}

      {activeTab === 'categories' && (
        <CategoriesPanel
          categories={categories}
          loading={categoriesLoading}
          error={categoriesError}
          onRefresh={() => void loadCategories()}
          onJumpToCategoryVideos={jumpToCategoryVideos}
          onAuthFailure={onAuthFailure}
        />
      )}

      {activeTab === 'viet69-explorer' && (
        <Viet69ExplorerPanel
          onOpenDbInspector={(id) => handleOpenInspector(id, null)}
          onImported={handleVideoImportedOrMutated}
          onAuthFailure={onAuthFailure}
        />
      )}

      {activeTab === 'viet69-pipeline' && (
        <Viet69PipelinePanel
          status={crawlStatus}
          statusLoading={crawlStatusLoading}
          statusError={crawlStatusError}
          onRefreshStatus={loadCrawlStatus}
          onImported={handleVideoImportedOrMutated}
          onOpenDbInspector={(id) => handleOpenInspector(id, null)}
          onAuthFailure={onAuthFailure}
        />
      )}

      {activeTab === 'settings' && <VideosSettingsPanel />}

      <CreateVideoModal
        open={createModalOpen}
        categories={categories}
        onClose={() => setCreateModalOpen(false)}
        onCreated={(created) => {
          triggerCatalogRefresh();
          if (created.id) {
            handleOpenInspector(created.id, null);
          }
        }}
        onAuthFailure={onAuthFailure}
      />

      <VideoInspectorDrawer
        videoId={inspectorTarget?.id ?? null}
        initialVideo={inspectorTarget?.initial}
        onClose={() => setInspectorTarget(null)}
        onChanged={handleVideoImportedOrMutated}
        onAuthFailure={onAuthFailure}
      />
    </div>
    </VideosSettingsProvider>
  );
}
