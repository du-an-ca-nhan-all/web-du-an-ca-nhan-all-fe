import { useCallback, useEffect, useState } from 'react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import type {
  PageVideoUrlDecodeWithIdModel,
  VideoUrlDecodeModel,
} from '../../../api/generated/data-contracts';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { DEFAULT_VIDEO_URL_TYPE } from '../videoConstants';

export type VideoUrlsMode = 'by-type' | 'not-have' | 'by-id';

interface UseVideoUrlsPanelOptions {
  selectedType: string;
  onAuthFailure: (message: string) => void;
}

export function useVideoUrlsPanel({ selectedType, onAuthFailure }: UseVideoUrlsPanelOptions) {
  const { serverConfig } = useAuth();
  const client = useBackendClient();
  const { notify } = useToast();

  const activeType = selectedType.trim() || DEFAULT_VIDEO_URL_TYPE;
  const [mode, setMode] = useState<VideoUrlsMode>('by-type');
  const [page, setPage] = useState(0);
  const [limit, setLimit] = useState(20);
  const [pageData, setPageData] = useState<PageVideoUrlDecodeWithIdModel | null>(null);

  const [lookupId, setLookupId] = useState('');
  const [lookupResults, setLookupResults] = useState<VideoUrlDecodeModel[] | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [savingUrl, setSavingUrl] = useState(false);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [backfillingId, setBackfillingId] = useState<string | null>(null);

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

  useEffect(() => {
    setPage(0);
  }, [activeType, mode, limit]);

  const loadPagedUrls = useCallback(async () => {
    if (mode === 'by-id') return;
    setLoading(true);
    setError(null);
    try {
      const data =
        mode === 'by-type'
          ? await executeApi(
              client.v1.findType({ type: activeType, page, limit }),
              serverConfig.useProxy
            )
          : await executeApi(
              client.v1.findNotHaveType({ type: activeType, page, limit }),
              serverConfig.useProxy
            );
      setPageData(data ?? null);
    } catch (err) {
      setError(handleApiError(err, 'Không thể tải danh sách Video URLs.'));
    } finally {
      setLoading(false);
    }
  }, [client, serverConfig.useProxy, mode, activeType, page, limit, handleApiError]);

  useEffect(() => {
    void loadPagedUrls();
  }, [loadPagedUrls]);

  const handleLookupById = useCallback(
    async (rawId?: string) => {
      const targetId = (rawId ?? lookupId).trim();
      if (!targetId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await executeApi(
          client.v1.findById1({ id: targetId }),
          serverConfig.useProxy
        );
        setLookupResults(Array.isArray(res) ? res : []);
      } catch (err) {
        setError(handleApiError(err, `Không tìm thấy URL cho video "${targetId}".`));
        setLookupResults([]);
      } finally {
        setLoading(false);
      }
    },
    [client, serverConfig.useProxy, lookupId, handleApiError]
  );

  const handleSaveUrl = useCallback(
    async (payload: {
      idVideo: string;
      typeVideoUrl: string;
      urlVideo: string;
      extraData?: string;
    }) => {
      setSavingUrl(true);
      try {
        await executeApi(
          client.v1.save({
            idVideo: payload.idVideo.trim(),
            typeVideoUrl: payload.typeVideoUrl.trim(),
            urlVideo: payload.urlVideo.trim(),
            extraData: payload.extraData?.trim() || undefined,
          }),
          serverConfig.useProxy
        );
        notify({
          tone: 'success',
          title: 'Đã lưu Video URL',
          description: `${payload.idVideo.trim()} (${payload.typeVideoUrl.trim()})`,
        });
        if (mode === 'by-id' && lookupId.trim() === payload.idVideo.trim()) {
          await handleLookupById(payload.idVideo.trim());
        } else {
          await loadPagedUrls();
        }
        return true;
      } catch (err) {
        notify({
          tone: 'error',
          title: 'Lưu Video URL thất bại',
          description: handleApiError(err, 'Vui lòng kiểm tra dữ liệu đầu vào.'),
        });
        return false;
      } finally {
        setSavingUrl(false);
      }
    },
    [client, serverConfig.useProxy, notify, mode, lookupId, handleLookupById, loadPagedUrls, handleApiError]
  );

  const handleDeleteUrl = useCallback(
    async (videoId: string, videoType: string) => {
      const key = `${videoId}::${videoType}`;
      setDeletingKey(key);
      try {
        await executeApi(
          client.v1.delete({ videoId, videoType }),
          serverConfig.useProxy
        );
        notify({
          tone: 'success',
          title: 'Đã xoá Video URL',
          description: `Đã gỡ type ${videoType} khỏi video "${videoId}".`,
        });
        if (mode === 'by-id') {
          await handleLookupById(videoId);
        } else {
          await loadPagedUrls();
        }
      } catch (err) {
        notify({
          tone: 'error',
          title: 'Xoá Video URL thất bại',
          description: handleApiError(err, 'Vui lòng thử lại.'),
        });
      } finally {
        setDeletingKey(null);
      }
    },
    [client, serverConfig.useProxy, notify, mode, handleLookupById, loadPagedUrls, handleApiError]
  );

  const handleBackfillViet69 = useCallback(
    async (slug: string) => {
      setBackfillingId(slug);
      try {
        const res = await executeApi(
          client.v1.importFromViet69({ slug }),
          serverConfig.useProxy
        );
        notify({
          tone: 'success',
          title: `Backfill Viet69: ${res?.status || 'Xong'}`,
          description: res?.message || `Đã import HLS cho "${slug}".`,
        });
        await loadPagedUrls();
      } catch (err) {
        notify({
          tone: 'error',
          title: 'Backfill Viet69 thất bại',
          description: handleApiError(err, 'Vui lòng thử lại.'),
        });
      } finally {
        setBackfillingId(null);
      }
    },
    [client, serverConfig.useProxy, notify, loadPagedUrls, handleApiError]
  );

  return {
    activeType,
    mode,
    setMode,
    page,
    setPage,
    limit,
    setLimit,
    pageData,
    lookupId,
    setLookupId,
    lookupResults,
    loading,
    error,
    savingUrl,
    deletingKey,
    backfillingId,
    loadPagedUrls,
    handleLookupById,
    handleSaveUrl,
    handleDeleteUrl,
    handleBackfillViet69,
  };
}
