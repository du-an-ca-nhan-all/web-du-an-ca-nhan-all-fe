import { useCallback, useEffect, useState } from 'react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import type {
  CategoryServiceModel,
  Viet69PageCrawlStatusResponse,
} from '../../../api/generated/data-contracts';
import { useAuth } from '../../../context/AuthContext';

interface UseVideosWorkspaceDataOptions {
  onAuthFailure: (message: string) => void;
}

export function useVideosWorkspaceData({ onAuthFailure }: UseVideosWorkspaceDataOptions) {
  const { serverConfig } = useAuth();
  const client = useBackendClient();

  const [categories, setCategories] = useState<CategoryServiceModel[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  const [crawlStatus, setCrawlStatus] = useState<Viet69PageCrawlStatusResponse | null>(null);
  const [crawlStatusLoading, setCrawlStatusLoading] = useState(false);
  const [crawlStatusError, setCrawlStatusError] = useState<string | null>(null);

  const [totalVideos, setTotalVideos] = useState<number | null>(null);

  const handleApiError = useCallback(
    (err: unknown, fallback: string): string => {
      if (err instanceof ApiClientError) {
        if (err.isAuthFailure) onAuthFailure(err.message);
        return err.message;
      }
      return fallback;
    },
    [onAuthFailure]
  );

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    setCategoriesError(null);
    try {
      const data = await executeApi(client.v1.categorys(), serverConfig.useProxy);
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      setCategoriesError(handleApiError(err, 'Không thể tải danh sách category.'));
    } finally {
      setCategoriesLoading(false);
    }
  }, [client, serverConfig.useProxy, handleApiError]);

  const loadCrawlStatus = useCallback(async () => {
    setCrawlStatusLoading(true);
    setCrawlStatusError(null);
    try {
      const data = await executeApi(client.v1.getStatus(), serverConfig.useProxy);
      setCrawlStatus(data ?? null);
    } catch (err) {
      setCrawlStatusError(handleApiError(err, 'Không thể tải trạng thái crawl job Viet69.'));
    } finally {
      setCrawlStatusLoading(false);
    }
  }, [client, serverConfig.useProxy, handleApiError]);

  useEffect(() => {
    void loadCategories();
    void loadCrawlStatus();
  }, [loadCategories, loadCrawlStatus]);

  return {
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
  };
}
