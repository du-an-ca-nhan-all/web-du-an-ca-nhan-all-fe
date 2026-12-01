import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GetLatestBackupManifestParams,
  type PostgresBackupManifest,
  type PostgresBackupResult,
  type PostgresRestoreResult,
} from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useCopyFeedback } from '../../hooks/useCopyFeedback';
import { formatFileSize } from '../../utils/format';
import { isAuthApiError } from '../../utils/github';

export interface UsePostgresBackupOptions {
  onAuthFailure: (message: string) => void;
}

export function usePostgresBackup({ onAuthFailure }: UsePostgresBackupOptions) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();
  const { copiedKey, copyText } = useCopyFeedback(1800);

  // Optional manifest source filter
  const [showSourceFilter, setShowSourceFilter] = useState(false);
  const [repository, setRepository] = useState('');
  const [branch, setBranch] = useState('');
  const [folderPath, setFolderPath] = useState('');

  // Manifest state
  const [manifest, setManifest] = useState<PostgresBackupManifest | null>(null);
  const [loadingManifest, setLoadingManifest] = useState(true);
  const [manifestError, setManifestError] = useState<string | null>(null);

  // Trigger backup state
  const [backingUp, setBackingUp] = useState(false);
  const [backupResult, setBackupResult] = useState<PostgresBackupResult | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);

  // Restore modal & result state
  const [restoreModalOpen, setRestoreModalOpen] = useState(false);
  const [restoreResult, setRestoreResult] = useState<PostgresRestoreResult | null>(null);

  const loadManifest = useCallback(
    async (override?: { repository?: string; branch?: string; folderPath?: string }) => {
      setLoadingManifest(true);
      setManifestError(null);

      const query: GetLatestBackupManifestParams = {};
      const repoVal = (override?.repository ?? repository).trim();
      const branchVal = (override?.branch ?? branch).trim();
      const folderVal = (override?.folderPath ?? folderPath).trim();
      if (repoVal) query.repository = repoVal;
      if (branchVal) query.branch = branchVal;
      if (folderVal) query.folderPath = folderVal;

      try {
        const data = await executeApi(
          v1.getLatestBackupManifest(query),
          serverConfig.useProxy
        );
        setManifest(data ?? null);
      } catch (err) {
        if (isAuthApiError(err)) {
          onAuthFailure(err.message);
          return;
        }
        setManifest(null);
        setManifestError(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể tải manifest bản backup PostgreSQL từ GitHub.'
        );
      } finally {
        setLoadingManifest(false);
      }
    },
    [v1, serverConfig.useProxy, repository, branch, folderPath, onAuthFailure]
  );

  useEffect(() => {
    void loadManifest({ repository: '', branch: '', folderPath: '' });
    // Load default manifest on initial mount or when backend client changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v1, serverConfig.useProxy]);

  const handleApplySourceFilter = (event: FormEvent) => {
    event.preventDefault();
    void loadManifest();
  };

  const handleResetSourceFilter = () => {
    setRepository('');
    setBranch('');
    setFolderPath('');
    void loadManifest({ repository: '', branch: '', folderPath: '' });
  };

  const handleTriggerBackup = async () => {
    if (backingUp) return;
    setBackingUp(true);
    setBackupError(null);
    try {
      const result = await executeApi(v1.triggerBackupNow(), serverConfig.useProxy);
      setBackupResult(result);
      notify({
        tone: result.success === false ? 'error' : 'success',
        title:
          result.success === false
            ? 'Sao lưu PostgreSQL thất bại'
            : 'Đã sao lưu PostgreSQL lên GitHub',
        description:
          result.message ||
          `${result.fileName || 'pg_backup_last.sql.gz'} · ${formatFileSize(result.fileSizeBytes)} · ${result.totalParts ?? 1} part`,
      });
      void loadManifest();
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Không thể thực thi sao lưu PostgreSQL ngay lúc này.';
      setBackupError(msg);
      notify({ tone: 'error', title: 'Sao lưu thất bại', description: msg });
    } finally {
      setBackingUp(false);
    }
  };

  const hasCustomSource = Boolean(repository.trim() || branch.trim() || folderPath.trim());
  const parts = Array.isArray(manifest?.parts) ? manifest.parts : [];
  const schemas = Array.isArray(manifest?.schemas) ? manifest.schemas : [];

  return {
    showSourceFilter,
    setShowSourceFilter,
    repository,
    setRepository,
    branch,
    setBranch,
    folderPath,
    setFolderPath,
    hasCustomSource,
    manifest,
    loadingManifest,
    manifestError,
    backingUp,
    backupResult,
    setBackupResult,
    backupError,
    restoreModalOpen,
    setRestoreModalOpen,
    restoreResult,
    setRestoreResult,
    copiedKey,
    copyText,
    parts,
    schemas,
    loadManifest,
    handleApplySourceFilter,
    handleResetSourceFilter,
    handleTriggerBackup,
  };
}
