import { useState } from 'react';
import { CheckCircle2, Plus, RefreshCw, Search, Shuffle, X, XCircle } from 'lucide-react';
import type { CategoryServiceModel } from '../../../api/generated/data-contracts';
import { VIDEO_URL_TYPES } from '../videoConstants';
import type { ExistsCheckResult } from './useVideoCatalog';

interface VideoCatalogToolbarProps {
  categories: CategoryServiceModel[];
  selectedCategory: string;
  selectedType: string;
  limit: number;
  loading: boolean;
  randomLoading: boolean;
  checkingExists: boolean;
  existsResult: ExistsCheckResult | null;
  onCategoryChange: (category: string) => void;
  onTypeChange: (type: string) => void;
  onLimitChange: (limit: number) => void;
  onRefresh: () => void;
  onRandomVideo: () => void;
  onOpenCreateModal: () => void;
  onCheckExists: (id: string) => void;
  onDismissExists: () => void;
  onOpenById: (id: string) => void;
}

export function VideoCatalogToolbar({
  categories,
  selectedCategory,
  selectedType,
  limit,
  loading,
  randomLoading,
  checkingExists,
  existsResult,
  onCategoryChange,
  onTypeChange,
  onLimitChange,
  onRefresh,
  onRandomVideo,
  onOpenCreateModal,
  onCheckExists,
  onDismissExists,
  onOpenById,
}: VideoCatalogToolbarProps) {
  const [lookupId, setLookupId] = useState('');
  const [customTypeInput, setCustomTypeInput] = useState(selectedType);

  const handleApplyCustomType = (e: React.FormEvent) => {
    e.preventDefault();
    onTypeChange(customTypeInput.trim());
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            aria-label="Lọc theo danh mục"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value="">Tất cả danh mục (Video mới nhất)</option>
            {categories.map((cat) => (
              <option key={cat.categoryId} value={cat.categoryId || ''}>
                {cat.name || cat.categoryId} ({cat.categoryId})
              </option>
            ))}
          </select>

          <select
            value={limit}
            onChange={(e) => onLimitChange(Number(e.target.value))}
            aria-label="Số video mỗi trang"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-100 focus:border-blue-500 focus:outline-none"
          >
            <option value={12}>12 / trang</option>
            <option value={24}>24 / trang</option>
            <option value={48}>48 / trang</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRandomVideo}
            disabled={randomLoading}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Ngẫu nhiên
          </button>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
          <button
            type="button"
            onClick={onOpenCreateModal}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 text-xs font-medium text-white transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Tạo video mới
          </button>
        </div>
      </div>

      {/* RequireVideoType filter chips + custom input */}
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800/80 pt-3">
        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
          requireVideoType:
        </span>
        <button
          type="button"
          onClick={() => {
            setCustomTypeInput('');
            onTypeChange('');
          }}
          className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
            !selectedType
              ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          Tất cả
        </button>
        {VIDEO_URL_TYPES.map((vt) => (
          <button
            key={vt.value}
            type="button"
            onClick={() => {
              setCustomTypeInput(vt.value);
              onTypeChange(vt.value);
            }}
            className={`cursor-pointer rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
              selectedType === vt.value
                ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {vt.shortLabel}
          </button>
        ))}

        <form onSubmit={handleApplyCustomType} className="flex items-center gap-1.5 ml-auto">
          <input
            type="text"
            value={customTypeInput}
            onChange={(e) => setCustomTypeInput(e.target.value)}
            placeholder="Hoặc nhiều type cách nhau dấu phẩy..."
            className="w-56 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            Lọc
          </button>
        </form>
      </div>

      {/* Quick ID Lookup + HEAD Exists Check */}
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800/80 pt-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            value={lookupId}
            onChange={(e) => setLookupId(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && lookupId.trim()) {
                e.preventDefault();
                onOpenById(lookupId.trim());
              }
            }}
            placeholder="Nhập Video ID / Slug để mở chi tiết (GET) hoặc kiểm tra tồn tại (HEAD)..."
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-8 pr-3 py-1.5 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none"
          />
        </div>
        <button
          type="button"
          disabled={!lookupId.trim() || checkingExists}
          onClick={() => onCheckExists(lookupId.trim())}
          className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
        >
          {checkingExists ? 'Đang kiểm tra...' : 'Kiểm tra HEAD'}
        </button>
        <button
          type="button"
          disabled={!lookupId.trim()}
          onClick={() => onOpenById(lookupId.trim())}
          className="cursor-pointer rounded-lg bg-slate-900 dark:bg-slate-100 px-3 py-1.5 text-xs font-medium text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white disabled:opacity-50"
        >
          Mở chi tiết
        </button>
      </div>

      {existsResult && (
        <div
          className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
            existsResult.exists
              ? 'border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-300'
              : 'border-amber-200 bg-amber-50/70 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {existsResult.exists ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0" />
            )}
            <span className="truncate">{existsResult.message}</span>
            {existsResult.exists && (
              <button
                type="button"
                onClick={() => onOpenById(existsResult.id)}
                className="cursor-pointer underline font-semibold shrink-0"
              >
                Xem chi tiết
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onDismissExists}
            aria-label="Đóng thông báo kiểm tra"
            className="cursor-pointer rounded p-0.5 hover:bg-black/5 dark:hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
