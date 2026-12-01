import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type PostgresRestoreRequest,
  type PostgresRestoreResult,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useEscapeKey } from '../../../hooks/useEscapeKey';
import { formatFileSize } from '../../../utils/format';
import { isAuthApiError } from '../../../utils/github';

export interface PostgresRestoreDefaultSource {
  repository: string;
  branch: string;
  folderPath: string;
}

export interface UsePostgresRestoreOptions {
  open: boolean;
  defaultSource: PostgresRestoreDefaultSource;
  onClose: () => void;
  onRestored: (result: PostgresRestoreResult) => void;
  onAuthFailure: (message: string) => void;
}

export function usePostgresRestore({
  open,
  defaultSource,
  onClose,
  onRestored,
  onAuthFailure,
}: UsePostgresRestoreOptions) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [repository, setRepository] = useState('');
  const [branch, setBranch] = useState('');
  const [folderPath, setFolderPath] = useState('');
  const [verifyChecksum, setVerifyChecksum] = useState(true);
  const [confirmText, setConfirmText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setRepository(defaultSource.repository);
    setBranch(defaultSource.branch);
    setFolderPath(defaultSource.folderPath);
    setVerifyChecksum(true);
    setConfirmText('');
    setError(null);
  }, [open, defaultSource.repository, defaultSource.branch, defaultSource.folderPath]);

  useEscapeKey(open && !submitting, onClose);

  const isConfirmed = confirmText.trim().toUpperCase() === 'RESTORE';

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!isConfirmed || submitting) return;

    setSubmitting(true);
    setError(null);

    const payload: PostgresRestoreRequest = {
      verifyChecksum,
    };
    if (repository.trim()) payload.repository = repository.trim();
    if (branch.trim()) payload.branch = branch.trim();
    if (folderPath.trim()) payload.folderPath = folderPath.trim();

    try {
      const result = await executeApi(v1.restoreFromBackup(payload), serverConfig.useProxy);
      notify({
        tone: result.success === false ? 'error' : 'success',
        title:
          result.success === false
            ? 'Phục hồi PostgreSQL thất bại'
            : 'Đã phục hồi PostgreSQL thành công',
        description:
          result.message ||
          `${result.fileName || 'pg_backup_last.sql.gz'} · ${formatFileSize(result.restoredSizeBytes)}`,
      });
      onRestored(result);
      onClose();
    } catch (err) {
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể phục hồi cơ sở dữ liệu PostgreSQL từ bản backup.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return {
    repository,
    setRepository,
    branch,
    setBranch,
    folderPath,
    setFolderPath,
    verifyChecksum,
    setVerifyChecksum,
    confirmText,
    setConfirmText,
    submitting,
    error,
    isConfirmed,
    handleSubmit,
  };
}
