import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Film,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
} from 'lucide-react';
import { ApiClientError, executeApi, useBackendClient } from '../../../api';
import type { CategoryServiceModel } from '../../../api/generated/data-contracts';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { extractCategoryCount } from '../videoConstants';
import { CategoryFormModal } from './CategoryFormModal';

interface CategoriesPanelProps {
  categories: CategoryServiceModel[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onJumpToCategoryVideos: (categoryId: string) => void;
  onAuthFailure: (message: string) => void;
}

export function CategoriesPanel({
  categories,
  loading,
  error,
  onRefresh,
  onJumpToCategoryVideos,
  onAuthFailure,
}: CategoriesPanelProps) {
  const { serverConfig } = useAuth();
  const client = useBackendClient();
  const { notify } = useToast();

  const [search, setSearch] = useState('');
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [countingId, setCountingId] = useState<string | null>(null);
  const [batchCounting, setBatchCounting] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryServiceModel | null>(null);
  const [repoCategoriesCount, setRepoCategoriesCount] = useState<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        (c.categoryId || '').toLowerCase().includes(q) ||
        (c.name || '').toLowerCase().includes(q) ||
        (c.describe || '').toLowerCase().includes(q)
    );
  }, [categories, search]);

  const handleCountOne = async (categoryId: string) => {
    setCountingId(categoryId);
    try {
      const res = await executeApi(
        client.v1.count({ category: categoryId }),
        serverConfig.useProxy
      );
      const countVal = extractCategoryCount(res);
      setCounts((prev) => ({ ...prev, [categoryId]: countVal }));
    } catch (err) {
      if (err instanceof ApiClientError && err.isAuthFailure) {
        onAuthFailure(err.message);
      }
      notify({
        tone: 'error',
        title: `Không thể đếm video của "${categoryId}"`,
        description: err instanceof Error ? err.message : 'Vui lòng thử lại.',
      });
    } finally {
      setCountingId(null);
    }
  };

  const handleCountVisible = async () => {
    const targets = filtered.map((c) => c.categoryId).filter((id): id is string => Boolean(id));
    if (targets.length === 0) return;
    setBatchCounting(true);
    try {
      const slice = targets.slice(0, 30);
      const results = await Promise.all(
        slice.map(async (catId) => {
          try {
            const res = await executeApi(
              client.v1.count({ category: catId }),
              serverConfig.useProxy
            );
            return [catId, extractCategoryCount(res)] as const;
          } catch {
            return null;
          }
        })
      );
      setCounts((prev) => {
        const next = { ...prev };
        for (const item of results) {
          if (item) next[item[0]] = item[1];
        }
        return next;
      });
      notify({
        tone: 'info',
        title: 'Đã hoàn tất thống kê số video',
        description: `Đã đếm ${slice.length} category đầu tiên đang hiển thị.`,
      });
    } finally {
      setBatchCounting(false);
    }
  };

  const handleVerifyRepoCategories = async () => {
    try {
      const res = await executeApi(client.v1.categorys1(), serverConfig.useProxy);
      const len = Array.isArray(res) ? res.length : 0;
      setRepoCategoriesCount(len);
      notify({
        tone: 'info',
        title: 'Kiểm tra /video_sex_remote_gitlab_db/categorys',
        description: `Endpoint trả về ${len} category đang dùng trong kho video.`,
      });
    } catch (err) {
      notify({
        tone: 'error',
        title: 'Kiểm tra category kho video thất bại',
        description: err instanceof Error ? err.message : 'Vui lòng thử lại.',
      });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo categoryId, tên hoặc mô tả..."
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={batchCounting || filtered.length === 0}
            onClick={() => void handleCountVisible()}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            {batchCounting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <BarChart3 className="h-3.5 w-3.5" />
            )}
            Đếm video ({Math.min(filtered.length, 30)})
          </button>
          <button
            type="button"
            onClick={() => void handleVerifyRepoCategories()}
            className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            title="GET /v1/api/video_sex_remote_gitlab_db/categorys"
          >
            Kiểm tra kho{repoCategoriesCount !== null ? ` (${repoCategoriesCount})` : ''}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onRefresh}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingCategory(null);
              setModalOpen(true);
            }}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 text-xs font-medium text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm Category
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 p-3.5 text-xs text-red-700 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 text-[11px] text-slate-500 dark:text-slate-400">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Category ID</th>
              <th className="px-4 py-2.5 font-semibold">Tên hiển thị</th>
              <th className="px-4 py-2.5 font-semibold">Mô tả</th>
              <th className="px-4 py-2.5 font-semibold">Type / TotalUse</th>
              <th className="px-4 py-2.5 font-semibold text-right">Số video</th>
              <th className="px-4 py-2.5 font-semibold text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                  {loading ? 'Đang tải danh sách category...' : 'Không có danh mục nào.'}
                </td>
              </tr>
            ) : (
              filtered.map((cat) => {
                const catId = cat.categoryId || '';
                const countVal = counts[catId];
                return (
                  <tr key={catId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-4 py-2.5 font-mono text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {catId}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-800 dark:text-slate-200">
                      {cat.name || '—'}
                    </td>
                    <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400 max-w-xs truncate">
                      {cat.describe || '—'}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {cat.categoryTypeId || '—'} / {cat.totalUse || '—'}
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      {countVal !== undefined ? (
                        <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                          {countVal.toLocaleString('vi-VN')}
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={countingId === catId}
                          onClick={() => void handleCountOne(catId)}
                          className="cursor-pointer text-[11px] text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50"
                        >
                          {countingId === catId ? '...' : 'Đếm'}
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onJumpToCategoryVideos(catId)}
                          className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          <Film className="h-3 w-3" />
                          Video
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCategory(cat);
                            setModalOpen(true);
                          }}
                          className="cursor-pointer rounded-md border border-slate-200 dark:border-slate-700 p-1 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                          title="Chỉnh sửa (PATCH)"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <CategoryFormModal
        open={modalOpen}
        editingCategory={editingCategory}
        onClose={() => setModalOpen(false)}
        onSaved={onRefresh}
        onAuthFailure={onAuthFailure}
      />
    </div>
  );
}
