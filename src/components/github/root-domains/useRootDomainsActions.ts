import { useCallback, useState, type FormEvent } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type RootDomainEntity,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { isAuthApiError } from '../../../utils/github';

interface UseRootDomainsActionsOptions {
  onRefresh: () => void;
  onAuthFailure: (message: string) => void;
}

export function normalizeRootDomainInput(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .toLowerCase();
}

export function useRootDomainsActions({
  onRefresh,
  onAuthFailure,
}: UseRootDomainsActionsOptions) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [domainInput, setDomainInput] = useState('');
  const [descriptionInput, setDescriptionInput] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleCreate = useCallback(
    async (event: FormEvent) => {
      event.preventDefault();
      setCreateError(null);

      const normalized = normalizeRootDomainInput(domainInput);
      if (!normalized || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(normalized)) {
        setCreateError('Vui lòng nhập root domain hợp lệ (ví dụ: quickgg.top).');
        return;
      }

      setCreating(true);
      try {
        const created = await executeApi(
          v1.createRootDomain({
            domain: normalized,
            ...(descriptionInput.trim() ? { description: descriptionInput.trim() } : {}),
          }),
          serverConfig.useProxy
        );
        setDomainInput('');
        setDescriptionInput('');
        notify({
          tone: 'success',
          title: 'Đã thêm tên miền gốc',
          description: created?.domain || normalized,
        });
        onRefresh();
      } catch (err) {
        if (isAuthApiError(err)) {
          onAuthFailure(err.message);
          return;
        }
        setCreateError(
          err instanceof ApiClientError
            ? err.message
            : 'Không thể thêm mới tên miền gốc. Vui lòng thử lại.'
        );
      } finally {
        setCreating(false);
      }
    },
    [domainInput, descriptionInput, v1, serverConfig.useProxy, notify, onRefresh, onAuthFailure]
  );

  const handleDelete = useCallback(
    async (item: RootDomainEntity) => {
      if (item.id === undefined) return;
      setDeletingId(item.id);
      setDeleteError(null);
      try {
        await executeApi(v1.deleteRootDomain({ id: item.id }), serverConfig.useProxy);
        setConfirmDeleteId(null);
        notify({
          tone: 'info',
          title: 'Đã xóa tên miền gốc',
          description: item.domain ? `${item.domain} (#${item.id})` : `ID #${item.id}`,
        });
        onRefresh();
      } catch (err) {
        if (isAuthApiError(err)) {
          onAuthFailure(err.message);
          return;
        }
        setDeleteError(
          err instanceof ApiClientError ? err.message : 'Không thể xóa tên miền gốc này.'
        );
      } finally {
        setDeletingId(null);
      }
    },
    [v1, serverConfig.useProxy, notify, onRefresh, onAuthFailure]
  );

  return {
    domainInput,
    setDomainInput,
    descriptionInput,
    setDescriptionInput,
    creating,
    createError,
    confirmDeleteId,
    setConfirmDeleteId,
    deletingId,
    deleteError,
    handleCreate,
    handleDelete,
  };
}
