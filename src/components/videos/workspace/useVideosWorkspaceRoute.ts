import { useCallback } from 'react';
import { buildAppUrl, useAppRoute, type VideosSubTab } from '../../../utils/router';

export function useVideosWorkspaceRoute() {
  const { route, navigate } = useAppRoute();

  const activeTab: VideosSubTab = route.videosTab;
  const selectedCategory = route.videosCategory;
  const selectedType = route.videosType;

  const setActiveTab = useCallback(
    (tab: VideosSubTab) => {
      navigate(buildAppUrl({ moduleId: 'videos-manage', videosTab: tab }));
    },
    [navigate]
  );

  const setCatalogFilters = useCallback(
    (next: { category?: string; type?: string }) => {
      navigate(
        buildAppUrl({
          moduleId: 'videos-manage',
          videosTab: 'catalog',
          videosCategory: next.category ?? selectedCategory,
          videosType: next.type ?? selectedType,
        }),
        { replace: true }
      );
    },
    [navigate, selectedCategory, selectedType]
  );

  const setUrlsType = useCallback(
    (type: string) => {
      navigate(
        buildAppUrl({
          moduleId: 'videos-manage',
          videosTab: 'urls',
          videosType: type,
        }),
        { replace: true }
      );
    },
    [navigate]
  );

  const jumpToCategoryVideos = useCallback(
    (categoryId: string) => {
      navigate(
        buildAppUrl({
          moduleId: 'videos-manage',
          videosTab: 'catalog',
          videosCategory: categoryId,
        })
      );
    },
    [navigate]
  );

  return {
    activeTab,
    selectedCategory,
    selectedType,
    setActiveTab,
    setCatalogFilters,
    setUrlsType,
    jumpToCategoryVideos,
  };
}
