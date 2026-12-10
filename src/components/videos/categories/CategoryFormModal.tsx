import { useEffect, useState } from 'react';
import { AlertCircle, FolderKanban, Loader2, X } from 'lucide-react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import type {
  CategoryServiceModel,
  CategoryUpsertRequest,
} from '../../../api/generated/data-contracts';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useEscapeKey } from '../../../hooks/useEscapeKey';

interface CategoryFormModalProps {
  open: boolean;
  editingCategory: CategoryServiceModel | null;
  onClose: () => void;
  onSaved: () => void;
  onAuthFailure: (message: string) => void;
}

export function CategoryFormModal({
  open,
  editingCategory,
  onClose,
  onSaved,
  onAuthFailure,
}: CategoryFormModalProps) {
  useEscapeKey(open, onClose);
  const { serverConfig } = useAuth();
  const client = useBackendClient();
  const { notify } = useToast();

  const isEdit = Boolean(editingCategory);
  const [categoryId, setCategoryId] = useState('');
  const [name, setName] = useState('');
  const [describe, setDescribe] = useState('');
  const [categoryTypeId, setCategoryTypeId] = useState('');
  const [totalUse, setTotalUse] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setCategoryId(editingCategory?.categoryId ?? '');
    setName(editingCategory?.name ?? '');
    setDescribe(editingCategory?.describe ?? '');
    setCategoryTypeId(editingCategory?.categoryTypeId ?? '');
    setTotalUse(editingCategory?.totalUse ?? '');
    setError(null);
  }, [open, editingCategory]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedId = categoryId.trim();
    if (!trimmedId) {
      setError('Vui lòng nhập categoryId.');
      return;
    }

    setSubmitting(true);
    setError(null);
    const payload: CategoryUpsertRequest = {
      categoryId: trimmedId,
      name: name.trim() || undefined,
      describe: describe.trim() || undefined,
      categoryTypeId: categoryTypeId.trim() || undefined,
      totalUse: totalUse.trim() || undefined,
    };

    try {
      if (isEdit) {
        await executeApi(client.v1.update(payload), serverConfig.useProxy);
      } else {
        await executeApi(client.v1.upsert(payload), serverConfig.useProxy);
      }
      notify({
        tone: 'success',
        title: isEdit ? 'Đã cập nhật Category' : 'Đã tạo / upsert Category',
        description: `Category "${trimmedId}" đã được lưu.`,
      });
      onSaved();
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.isAuthFailure) onAuthFailure(err.message);
        setError(err.message);
      } else {
        setError('Không thể lưu thông tin Category.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 dark:bg-black/70 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <FolderKanban className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <div>
              <h2
                id="category-modal-title"
                className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                {isEdit ? 'Cập nhật Category' : 'Tạo / Upsert Category'}
              </h2>
              <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {isEdit ? 'PATCH /v1/api/category' : 'POST /v1/api/category'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="p-5 space-y-3.5">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Category ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              readOnly={isEdit}
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              placeholder="vi-du-sinh-vien"
              className={`w-full rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none ${
                isEdit ? 'bg-slate-100 dark:bg-slate-800/70' : 'bg-slate-50 dark:bg-slate-900'
              }`}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Tên hiển thị (name)
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Tên danh mục..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Mô tả (describe)
            </label>
            <textarea
              rows={2}
              value={describe}
              onChange={(e) => setDescribe(e.target.value)}
              placeholder="Mô tả danh mục..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                categoryTypeId
              </label>
              <input
                type="text"
                value={categoryTypeId}
                onChange={(e) => setCategoryTypeId(e.target.value)}
                placeholder="Tuỳ chọn"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                totalUse
              </label>
              <input
                type="text"
                value={totalUse}
                onChange={(e) => setTotalUse(e.target.value)}
                placeholder="Tuỳ chọn"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-medium text-white disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isEdit ? 'Cập nhật' : 'Lưu Category'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
