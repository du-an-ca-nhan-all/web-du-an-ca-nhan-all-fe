import { Check, Copy, Trash2, X } from 'lucide-react';
import type { UploadedHistoryEntry } from './types';
import { getPrimaryAccessUrl, MAX_HISTORY_ITEMS } from './uploadUtils';

interface UploadHistoryListProps {
  history: UploadedHistoryEntry[];
  latestEntryId: string | null;
  copiedKey: string | null;
  onSelectEntry: (entry: UploadedHistoryEntry) => void;
  onCopy: (text: string, key: string) => void;
  onRemoveItem: (id: string) => void;
  onClearHistory: () => void;
}

export function UploadHistoryList({
  history,
  latestEntryId,
  copiedKey,
  onSelectEntry,
  onCopy,
  onRemoveItem,
  onClearHistory,
}: UploadHistoryListProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
        <div>
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Lịch sử tải lên gần đây ({history.length})
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Lưu tối đa {MAX_HISTORY_ITEMS} tệp trên trình duyệt để tiện sao chép lại
          </p>
        </div>
        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:hover:border-red-900/60 dark:hover:bg-red-950/35 dark:hover:text-red-400 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Xóa tất cả
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="px-6 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Chưa có lịch sử tải tệp nào.
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs max-h-80 overflow-y-auto">
          {history.map((item) => {
            const accessUrl = getPrimaryAccessUrl(item.response);
            const isActive = latestEntryId === item.id;
            return (
              <div
                key={item.id}
                onClick={() => onSelectEntry(item)}
                className={`cursor-pointer flex items-center justify-between gap-3 px-5 py-3 transition-colors ${
                  isActive
                    ? 'bg-blue-50/60 dark:bg-blue-950/25'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/45'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-mono font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {item.response.content?.name || item.originalFileName}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {accessUrl || 'Không có link trả về'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {accessUrl && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onCopy(accessUrl, `hist-${item.id}`);
                      }}
                      title="Sao chép link"
                      className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      {copiedKey === `hist-${item.id}` ? (
                        <Check className="h-3 w-3 text-emerald-600" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      Chép
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveItem(item.id);
                    }}
                    aria-label="Xóa khỏi lịch sử"
                    className="cursor-pointer rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800 dark:hover:text-red-400 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
