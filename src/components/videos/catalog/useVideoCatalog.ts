import { useCallback, useEffect, useState } from 'react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import type {
  PageVideoSexRemoteGitlabServiceModel,
  VideoSexRemoteGitlabServiceModel,
} from '../../../api/generated/data-contracts';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';

interface UseVideoCatalogOptions {
  selectedCategory: string;
  selectedType: string;
  refreshTrigger: number;
  onTotalChange: (total: number) => void;
  onOpenInspector: (videoId: string, initial?: VideoSexRemoteGitlabServiceModel | null) => void;
  onAuthFailure: (message: string) => void;
}

export interface ExistsCheckResult {
  id: string;
  exists: boolean;
  message: string;
}

export function useVideoCatalog({
  selectedCategory,
  selectedType,
  refreshTrigger,
  onTotalChange,
  onOpenInspector,
  onAuthFailure,
}: UseVideoCatalogOptions) {
  const { serverConfig } = useAuth();
  const client = useBackendClient();
  const { notify } = useToast();

  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(12);
  const [pageData, setPageData] = useState<PageVideoSexRemoteGitlabServiceModel | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [randomLoading, setRandomLoading] = useState(false);
  const [checkingExists, setCheckingExists] = useState(false);
  const [existsResult, setExistsResult] = useState<ExistsCheckResult | null>(null);

  useEffect(() => {
    setPage(0);
  }, [selectedCategory, selectedType, limit]);

  const loadVideos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const requireVideoType = selectedType.trim() || undefined;
      const data = selectedCategory.trim()
        ? await executeApi(
            client.v1.videoByCategory({
              category: selectedCategory.trim(),
              page,
              limit,
              requireVideoType,
            }),
            serverConfig.useProxy
          )
        : await executeApi(
            client.v1.newVideo({
              page,
              limit,
              requireVideoType,
            }),
            serverConfig.useProxy
          );
      setPageData(data ?? null);
      if (!selectedCategory.trim() && !requireVideoType && typeof data?.totalElements === 'number') {
        onTotalChange(data.totalElements);
      }
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.isAuthFailure) onAuthFailure(err.message);
        setError(err.message);
      } else {
        setError('Không thể tải danh sách video.');
      }
    } finally {
      setLoading(false);
    }
  }, [
    client,
    serverConfig.useProxy,
    selectedCategory,
    selectedType,
    page,
    limit,
    onTotalChange,
    onAuthFailure,
  ]);

  useEffect(() => {
    void loadVideos();
  }, [loadVideos, refreshTrigger]);

  const handleFetchRandom = useCallback(async () => {
    setRandomLoading(true);
    try {
      const requireVideoType = selectedType.trim() || undefined;
      const res = await executeApi(
        client.v1.findRandom({ requireVideoType }),
        serverConfig.useProxy
      );
      const first = res?.content?.[0];
      if (first?.id) {
        onOpenInspector(first.id, first);
      } else {
        notify({
          tone: 'info',
          title: 'Không tìm thấy video ngẫu nhiên',
          description: requireVideoType
            ? `Không có video nào khớp requireVideoType="${requireVideoType}".`
            : 'Kho video hiện đang trống.',
        });
      }
    } catch (err) {
      if (err instanceof ApiClientError && err.isAuthFailure) {
        onAuthFailure(err.message);
      }
      notify({
        tone: 'error',
        title: 'Lấy video ngẫu nhiên thất bại',
        description: err instanceof Error ? err.message : 'Vui lòng thử lại.',
      });
    } finally {
      setRandomLoading(false);
    }
  }, [client, serverConfig.useProxy, selectedType, onOpenInspector, notify, onAuthFailure]);

  const handleCheckExists = useCallback(
    async (rawId: string) => {
      const id = rawId.trim();
      if (!id) return;
      setCheckingExists(true);
      setExistsResult(null);
      try {
        await client.v1.existsById({ id }, { format: 'text' });
        setExistsResult({
          id,
          exists: true,
          message: `Video "${id}" đã tồn tại trong cơ sở dữ liệu (HEAD 200 OK).`,
        });
      } catch (err: unknown) {
        const status =
          typeof err === 'object' && err !== null && 'status' in err
            ? Number((err as { status?: number }).status)
            : 0;
        if (status === 404) {
          setExistsResult({
            id,
            exists: false,
            message: `Video "${id}" không tồn tại trong hệ thống (HEAD 404 Not Found).`,
          });
        } else {
          setExistsResult({
            id,
            exists: false,
            message:
              err instanceof Error
                ? `Lỗi kiểm tra tồn tại: ${err.message}`
                : `Không thể kiểm tra tồn tại cho "${id}" (HTTP ${status || 'ERR'}).`,
          });
        }
      } finally {
        setCheckingExists(false);
      }
    },
    [client]
  );

  return {
    page,
    setPage,
    limit,
    setLimit,
    pageData,
    loading,
    error,
    loadVideos,
    randomLoading,
    handleFetchRandom,
    checkingExists,
    existsResult,
    setExistsResult,
    handleCheckExists,
  };
}
