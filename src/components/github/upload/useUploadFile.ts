import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type UploadFileParams,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useCopyFeedback } from '../../../hooks/useCopyFeedback';
import { isAuthApiError } from '../../../utils/github';
import type { UploadFilePanelProps, UploadedHistoryEntry, UploadProgress } from './types';
import { buildRepoOptions, getPrimaryAccessUrl } from './uploadUtils';
import { useUploadHistory } from './useUploadHistory';
import { useUploadQueue } from './useUploadQueue';

export function useUploadFile({ repos, activeOrg, onAuthFailure }: UploadFilePanelProps) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();
  const { copiedKey, copyText } = useCopyFeedback(1800);
  const historyState = useUploadHistory();

  const mountedRef = useRef(true);
  const [showOptions, setShowOptions] = useState(false);
  const [useCustomRepo, setUseCustomRepo] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState('');
  const [customRepo, setCustomRepo] = useState('');
  const [folderPath, setFolderPath] = useState('');
  const [commitMessage, setCommitMessage] = useState('');
  const [randomFileName, setRandomFileName] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const clearUploadError = useCallback(() => setUploadError(null), []);
  const notifyPaste = useCallback(
    (count: number, firstFileName: string) => {
      notify({
        tone: 'info',
        title: `Đã dán ${count} tệp từ clipboard`,
        description: firstFileName,
      });
    },
    [notify]
  );

  const queue = useUploadQueue({ onPasteNotify: notifyPaste, onClearError: clearUploadError });
  const repoOptions = useMemo(() => buildRepoOptions(repos, activeOrg), [repos, activeOrg]);

  const handleCopy = useCallback(
    async (text: string, key: string) => {
      const ok = await copyText(text, key);
      notify(
        ok
          ? { tone: 'info', title: 'Đã sao chép liên kết', description: text }
          : { tone: 'error', title: 'Không thể sao chép vào khay nhớ tạm' }
      );
    },
    [copyText, notify]
  );

  const handleUploadSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setUploadError(null);

    if (queue.selectedFiles.length === 0) {
      setUploadError('Vui lòng chọn ít nhất một tệp để tải lên.');
      return;
    }

    const repositoryTarget = (useCustomRepo ? customRepo : selectedRepo).trim();
    const cleanPath = folderPath.trim().replace(/^\/+|\/+$/g, '');
    const cleanMessage = commitMessage.trim();

    const queryParams: UploadFileParams = {
      randomFileName,
      ...(cleanPath ? { path: cleanPath } : {}),
      ...(cleanMessage ? { commitMessage: cleanMessage } : {}),
      ...(repositoryTarget ? { repository: repositoryTarget } : {}),
    };

    setUploading(true);
    setUploadProgress({ current: 0, total: queue.selectedFiles.length });

    const createdEntries: UploadedHistoryEntry[] = [];
    const failedFiles: File[] = [];
    let lastErrorMsg: string | null = null;

    for (let i = 0; i < queue.selectedFiles.length; i += 1) {
      const file = queue.selectedFiles[i];
      if (!mountedRef.current) return;
      setUploadProgress({ current: i + 1, total: queue.selectedFiles.length });

      try {
        const response = await executeApi(
          v1.uploadFile(queryParams, { file }),
          serverConfig.useProxy
        );
        createdEntries.push({
          id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
          uploadedAt: new Date().toISOString(),
          originalFileName: file.name,
          mimeType: file.type,
          fileSize: response.content?.size ?? file.size,
          repositoryRequested: repositoryTarget || undefined,
          response,
        });
      } catch (err) {
        if (isAuthApiError(err)) {
          onAuthFailure(err.message);
          if (mountedRef.current) {
            setUploading(false);
            setUploadProgress(null);
          }
          return;
        }
        failedFiles.push(file);
        lastErrorMsg =
          err instanceof ApiClientError
            ? `${file.name}: ${err.message}`
            : `${file.name}: Tải lên thất bại.`;
      }
    }

    if (!mountedRef.current) return;

    if (createdEntries.length > 0) {
      const newestFirst = [...createdEntries].reverse();
      historyState.prependHistoryEntries(newestFirst);
      const primaryUrl = getPrimaryAccessUrl(newestFirst[0].response);
      notify({
        tone: 'success',
        title:
          createdEntries.length === 1
            ? 'Tải file lên thành công'
            : `Đã tải lên ${createdEntries.length}/${queue.selectedFiles.length} tệp`,
        description: primaryUrl || newestFirst[0].originalFileName,
      });
    }

    if (failedFiles.length > 0 && lastErrorMsg) {
      setUploadError(lastErrorMsg);
      queue.setSelectedFiles(failedFiles);
    } else {
      queue.setSelectedFiles([]);
    }

    setUploading(false);
    setUploadProgress(null);
  };

  return {
    ...historyState,
    ...queue,
    showOptions,
    setShowOptions,
    useCustomRepo,
    setUseCustomRepo,
    selectedRepo,
    setSelectedRepo,
    customRepo,
    setCustomRepo,
    folderPath,
    setFolderPath,
    commitMessage,
    setCommitMessage,
    randomFileName,
    setRandomFileName,
    uploading,
    uploadProgress,
    uploadError,
    copiedKey,
    repoOptions,
    activeRepoSummary: (useCustomRepo ? customRepo : selectedRepo).trim() || 'Tự động',
    activePathSummary: folderPath.trim().replace(/^\/+|\/+$/g, '') || '/',
    handleCopy,
    handleUploadSubmit,
  };
}
