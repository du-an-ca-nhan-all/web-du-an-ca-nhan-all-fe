import {
  AlertCircle,
  Check,
  Copy,
  Database,
  Loader2,
  Play,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import type { PostgresBackupManifest } from '../../api';
import { formatFileSize } from '../../utils/format';

type ManifestParts = NonNullable<PostgresBackupManifest['parts']>;

interface ManifestChunksListProps {
  manifest: PostgresBackupManifest | null;
  loadingManifest: boolean;
  manifestError: string | null;
  backingUp: boolean;
  parts: ManifestParts;
  schemas: string[];
  copiedKey: string | null;
  onCopy: (value?: string | null) => void;
  onRetryLoad: () => void;
  onTriggerBackup: () => void;
}

export function ManifestChunksList({
  manifest,
  loadingManifest,
  manifestError,
  backingUp,
  parts,
  schemas,
  copiedKey,
  onCopy,
  onRetryLoad,
  onTriggerBackup,
}: ManifestChunksListProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-3.5">
        <div className="flex items-center gap-2 min-w-0">
          <Database className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            Chi tiết Manifest &amp; Danh sách Chunk
          </h3>
        </div>
        {manifest?.sha256 && (
          <button
            type="button"
            onClick={() => onCopy(manifest.sha256)}
            title={`Sao chép SHA-256: ${manifest.sha256}`}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#090D16] px-2.5 py-1 font-mono text-[11px] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>SHA-256: {manifest.sha256.slice(0, 14)}…</span>
            {copiedKey === manifest.sha256 ? (
              <Check className="h-3 w-3 text-emerald-600" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
          </button>
        )}
      </div>

      {loadingManifest ? (
        <div className="flex flex-col items-center justify-center py-14 text-xs text-slate-500 dark:text-slate-400 gap-2.5">
          <Loader2 className="h-5 w-5 animate-spin text-blue-600 dark:text-blue-400" />
          <span>Đang tải pg_backup_last.sql.gz.manifest.json từ GitHub...</span>
        </div>
      ) : manifestError ? (
        <div className="px-6 py-12 text-center space-y-2.5">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 dark:bg-red-950/40 text-red-500">
            <AlertCircle className="h-5 w-5" />
          </div>
          <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Không tải được manifest bản backup
          </p>
          <p className="mx-auto max-w-md text-xs text-slate-500 dark:text-slate-400">
            {manifestError}
          </p>
          <div className="pt-2 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={onRetryLoad}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Thử lại
            </button>
            <button
              type="button"
              onClick={onTriggerBackup}
              disabled={backingUp}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs font-medium text-white disabled:opacity-50 transition-colors"
            >
              <Play className="h-3.5 w-3.5" />
              Tạo bản backup mới
            </button>
          </div>
        </div>
      ) : !manifest ? (
        <div className="px-6 py-14 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400">
            <Database className="h-5 w-5" />
          </div>
          <p className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Chưa có bản backup nào trên GitHub
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Nhấn <strong>Sao lưu ngay</strong> để xuất toàn bộ schema PostgreSQL và upload lên GitHub.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {/* Schemas strip */}
          {schemas.length > 0 && (
            <div className="px-5 py-3.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">
                Schemas:
              </span>
              {schemas.map((schema) => (
                <span
                  key={schema}
                  className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#090D16] px-2 py-0.5 font-mono text-[11px] text-slate-700 dark:text-slate-300"
                >
                  {schema}
                </span>
              ))}
            </div>
          )}

          {/* Chunks table */}
          {parts.length === 0 ? (
            <div className="px-5 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              Manifest không có danh sách chunk (có thể là định dạng file đơn cũ).
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400">
                    <th className="py-2.5 pl-5 pr-3 font-medium whitespace-nowrap">Part #</th>
                    <th className="py-2.5 px-3 font-medium">Tên tệp chunk</th>
                    <th className="py-2.5 px-3 font-medium whitespace-nowrap">Dung lượng</th>
                    <th className="py-2.5 pl-3 pr-5 font-medium">SHA-256</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {parts.map((part, idx) => (
                    <tr
                      key={part.fileName || part.index || idx}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/35 transition-colors"
                    >
                      <td className="py-2.5 pl-5 pr-3 font-mono font-semibold tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        #{part.index ?? idx + 1}
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {part.fileName || '—'}
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {formatFileSize(part.sizeBytes)}
                      </td>
                      <td className="py-2.5 pl-3 pr-5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {part.sha256 ? (
                          <button
                            type="button"
                            onClick={() => onCopy(part.sha256)}
                            title={`Sao chép SHA-256: ${part.sha256}`}
                            className="cursor-pointer inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                          >
                            <span>{part.sha256.slice(0, 20)}…</span>
                            {copiedKey === part.sha256 ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </button>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
