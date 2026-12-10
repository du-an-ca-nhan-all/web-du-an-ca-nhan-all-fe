import { useState } from 'react';
import { AlertCircle, Film, Loader2, X } from 'lucide-react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import type {
  CategoryServiceModel,
  CreateVideoRequest,
} from '../../../api/generated/data-contracts';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { useEscapeKey } from '../../../hooks/useEscapeKey';

interface CreateVideoModalProps {
  open: boolean;
  categories: CategoryServiceModel[];
  onClose: () => void;
  onCreated: (created: CreateVideoRequest) => void;
  onAuthFailure: (message: string) => void;
}

export function CreateVideoModal({
  open,
  categories,
  onClose,
  onCreated,
  onAuthFailure,
}: CreateVideoModalProps) {
  useEscapeKey(open, onClose);
  const { serverConfig } = useAuth();
  const client = useBackendClient();
  const { notify } = useToast();

  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [m3u8url, setM3u8url] = useState('');
  const [googleUrl, setGoogleUrl] = useState('');
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const toggleCategory = (catId: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(catId) ? prev.filter((item) => item !== catId) : [...prev, catId]
    );
  };

  const resetForm = () => {
    setId('');
    setName('');
    setDescription('');
    setImageUrl('');
    setM3u8url('');
    setGoogleUrl('');
    setSelectedCategoryIds([]);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedId = id.trim();
    if (!trimmedId) {
      setError('Vui lòng nhập ID / Slug của video.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const categoryServiceModels = selectedCategoryIds
        .map((catId) => categories.find((c) => c.categoryId === catId) ?? { categoryId: catId })
        .filter(Boolean);

      const payload: CreateVideoRequest = {
        id: trimmedId,
        name: name.trim() || undefined,
        description: description.trim() || undefined,
        imageUrl: imageUrl.trim() || undefined,
        m3u8url: m3u8url.trim() || undefined,
        googleUrl: googleUrl.trim() || undefined,
        categoryServiceModels: categoryServiceModels.length > 0 ? categoryServiceModels : undefined,
      };

      const res = await executeApi(client.v1.createVideo(payload), serverConfig.useProxy);
      notify({
        tone: 'success',
        title: 'Đã tạo video mới',
        description: `Video "${trimmedId}" đã được lưu vào hệ thống.`,
      });
      onCreated(res ?? payload);
      resetForm();
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.isAuthFailure) onAuthFailure(err.message);
        setError(err.message);
      } else {
        setError('Không thể tạo mới video.');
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
      aria-labelledby="create-video-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Film className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <div>
              <h2
                id="create-video-title"
                className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100"
              >
                Tạo mới Video
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                POST /v1/api/video_sex_remote_gitlab_db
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

        <form onSubmit={(e) => void handleSubmit(e)} className="flex-1 overflow-y-auto p-5 space-y-4">
          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3 text-xs text-red-700 dark:text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Video ID / Slug <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="vi-du-slug-video-01"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Tiêu đề (name)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nhập tiêu đề hiển thị..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Mô tả (description)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mô tả nội dung video..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Image URL (thumbnail)
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://cdn.example.com/thumb.webp"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                M3U8 URL (m3u8url)
              </label>
              <input
                type="url"
                value={m3u8url}
                onChange={(e) => setM3u8url(e.target.value)}
                placeholder="https://.../index.m3u8"
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Google URL (googleUrl)
              </label>
              <input
                type="url"
                value={googleUrl}
                onChange={(e) => setGoogleUrl(e.target.value)}
                placeholder="https://www.blogger.com/video.g?token=..."
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {categories.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Gắn danh mục ({selectedCategoryIds.length} đã chọn)
              </label>
              <div className="max-h-36 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-2 flex flex-wrap gap-1.5">
                {categories.map((cat) => {
                  const catId = cat.categoryId || '';
                  const selected = selectedCategoryIds.includes(catId);
                  return (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => toggleCategory(catId)}
                      className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                        selected
                          ? 'border-blue-500 bg-blue-600 text-white'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400'
                      }`}
                    >
                      {cat.name || catId}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-medium text-white disabled:opacity-50"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Lưu video
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
