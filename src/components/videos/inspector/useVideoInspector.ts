import { useCallback, useEffect, useState } from 'react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import type {
  VideoSexRemoteGitlabServiceModel,
  VideoUrlDecodeModel,
  Viet69ImportResponse,
} from '../../../api/generated/data-contracts';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { DEFAULT_VIDEO_URL_TYPE } from '../videoConstants';

interface UseVideoInspectorOptions {
  videoId: string | null;
  initialVideo?: VideoSexRemoteGitlabServiceModel | null;
  onChanged: () => void;
  onDeletedEntireVideo: () => void;
  onAuthFailure: (message: string) => void;
}

export function useVideoInspector({
  videoId,
  initialVideo,
  onChanged,
  onDeletedEntireVideo,
  onAuthFailure,
}: UseVideoInspectorOptions) {
  const { serverConfig } = useAuth();
  const client = useBackendClient();
  const { notify } = useToast();

  const [detail, setDetail] = useState<VideoSexRemoteGitlabServiceModel | null>(
    initialVideo ?? null
  );
  const [urls, setUrls] = useState<VideoUrlDecodeModel[]>([]);
  const [findSubVideo, setFindSubVideo] = useState(true);
  const [requireVideoType, setRequireVideoType] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [imageUrlInput, setImageUrlInput] = useState('');
  const [savingImage, setSavingImage] = useState(false);

  const [newUrlType, setNewUrlType] = useState<string>(DEFAULT_VIDEO_URL_TYPE);
  const [newUrlValue, setNewUrlValue] = useState('');
  const [newUrlExtra, setNewUrlExtra] = useState('');
  const [savingUrl, setSavingUrl] = useState(false);

  const [confirmDeleteType, setConfirmDeleteType] = useState<string | null>(null);
  const [deletingType, setDeletingType] = useState<string | null>(null);

  const [importingBackfill, setImportingBackfill] = useState(false);
  const [backfillResult, setBackfillResult] = useState<Viet69ImportResponse | null>(null);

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

  const loadDetailAndUrls = useCallback(async () => {
    if (!videoId) return;
    setLoading(true);
    setError(null);
    try {
      const [detailRes, urlsRes] = await Promise.all([
        executeApi(
          client.v1.findById({
            id: videoId,
            findSubVideo,
            requireVideoType: requireVideoType.trim() || undefined,
          }),
          serverConfig.useProxy
        ),
        executeApi(client.v1.findById1({ id: videoId }), serverConfig.useProxy).catch(() => []),
      ]);
      setDetail(detailRes ?? null);
      setImageUrlInput(detailRes?.imageUrl ?? '');
      setUrls(Array.isArray(urlsRes) ? urlsRes : []);
    } catch (err) {
      setError(handleApiError(err, `Không tìm thấy thông tin video "${videoId}".`));
    } finally {
      setLoading(false);
    }
  }, [client, serverConfig.useProxy, videoId, findSubVideo, requireVideoType, handleApiError]);

  useEffect(() => {
    if (!videoId) {
      setDetail(null);
      setUrls([]);
      setBackfillResult(null);
      setConfirmDeleteType(null);
      return;
    }
    setDetail(initialVideo ?? null);
    setImageUrlInput(initialVideo?.imageUrl ?? '');
    setBackfillResult(null);
    setConfirmDeleteType(null);
    void loadDetailAndUrls();
  }, [videoId, initialVideo, loadDetailAndUrls]);

  const handleUpdateImageUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoId || !imageUrlInput.trim()) return;
    setSavingImage(true);
    try {
      const updated = await executeApi(
        client.v1.updateImageUrl({ id: videoId, imageUrl: imageUrlInput.trim() }),
        serverConfig.useProxy
      );
      setDetail((prev) => ({
        ...prev,
        imageUrl: updated?.imageUrl ?? imageUrlInput.trim(),
      }));
      notify({
        tone: 'success',
        title: 'Đã cập nhật Image URL',
        description: `Ảnh đại diện cho video "${videoId}" đã được lưu.`,
      });
      onChanged();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Cập nhật Image URL thất bại',
        description: handleApiError(err, 'Vui lòng thử lại.'),
      });
    } finally {
      setSavingImage(false);
    }
  };

  const handleSaveVideoUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoId || !newUrlType.trim() || !newUrlValue.trim()) return;
    setSavingUrl(true);
    try {
      await executeApi(
        client.v1.save({
          idVideo: videoId,
          typeVideoUrl: newUrlType.trim(),
          urlVideo: newUrlValue.trim(),
          extraData: newUrlExtra.trim() || undefined,
        }),
        serverConfig.useProxy
      );
      notify({
        tone: 'success',
        title: 'Đã lưu Video URL',
        description: `Type ${newUrlType.trim()} đã được lưu cho "${videoId}".`,
      });
      setNewUrlValue('');
      setNewUrlExtra('');
      await loadDetailAndUrls();
      onChanged();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Lưu Video URL thất bại',
        description: handleApiError(err, 'Vui lòng thử lại.'),
      });
    } finally {
      setSavingUrl(false);
    }
  };

  const handleDeleteByType = async (videoType: string) => {
    if (!videoId) return;
    const isLastType = urls.length <= 1;
    setDeletingType(videoType);
    try {
      await executeApi(
        client.v1.delete({ videoId, videoType }),
        serverConfig.useProxy
      );
      notify({
        tone: 'success',
        title: isLastType ? 'Đã xoá video khỏi hệ thống' : `Đã xoá URL type ${videoType}`,
        description: isLastType
          ? `Do ${videoType} là URL cuối cùng nên bản ghi video "${videoId}" đã được xoá hoàn toàn.`
          : `URL type ${videoType} của "${videoId}" đã được gỡ bỏ.`,
      });
      setConfirmDeleteType(null);
      onChanged();
      if (isLastType) {
        onDeletedEntireVideo();
      } else {
        await loadDetailAndUrls();
      }
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Xoá URL thất bại',
        description: handleApiError(err, 'Vui lòng thử lại.'),
      });
    } finally {
      setDeletingType(null);
    }
  };

  const handleViet69Backfill = async () => {
    if (!videoId) return;
    setImportingBackfill(true);
    setBackfillResult(null);
    try {
      const res = await executeApi(
        client.v1.importFromViet69({ slug: videoId }),
        serverConfig.useProxy
      );
      setBackfillResult(res ?? null);
      notify({
        tone: 'success',
        title: `Viet69 Import: ${res?.status || 'Hoàn tất'}`,
        description: res?.message || `Đã xử lý slug "${videoId}".`,
      });
      await loadDetailAndUrls();
      onChanged();
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Import / Backfill Viet69 thất bại',
        description: handleApiError(err, 'Vui lòng kiểm tra trạng thái server.'),
      });
    } finally {
      setImportingBackfill(false);
    }
  };

  return {
    detail,
    urls,
    findSubVideo,
    setFindSubVideo,
    requireVideoType,
    setRequireVideoType,
    loading,
    error,
    loadDetailAndUrls,
    imageUrlInput,
    setImageUrlInput,
    savingImage,
    handleUpdateImageUrl,
    newUrlType,
    setNewUrlType,
    newUrlValue,
    setNewUrlValue,
    newUrlExtra,
    setNewUrlExtra,
    savingUrl,
    handleSaveVideoUrl,
    confirmDeleteType,
    setConfirmDeleteType,
    deletingType,
    handleDeleteByType,
    importingBackfill,
    backfillResult,
    handleViet69Backfill,
  };
}
