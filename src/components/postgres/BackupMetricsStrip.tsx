import { Clock, FileArchive, HardDrive, Layers } from 'lucide-react';
import type { PostgresBackupManifest } from '../../api';
import { formatDateTime, formatFileSize } from '../../utils/format';

interface BackupMetricsStripProps {
  manifest: PostgresBackupManifest | null;
  partsCount: number;
  schemas: string[];
}

export function BackupMetricsStrip({
  manifest,
  partsCount,
  schemas,
}: BackupMetricsStripProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Bản backup mới nhất
          </span>
          <Clock className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <p className="mt-1.5 font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-slate-50 truncate">
          {manifest?.createdAt ? formatDateTime(manifest.createdAt) : '—'}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
          {manifest?.engine || 'PostgreSQL'}
          {manifest?.version !== undefined ? ` · v${manifest.version}` : ''}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Tổng dung lượng
          </span>
          <HardDrive className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
          {formatFileSize(manifest?.totalSizeBytes)}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
          Chunk tối đa: {formatFileSize(manifest?.chunkSizeBytes)}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Số phần (Chunks)
          </span>
          <FileArchive className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
          {manifest?.totalParts ?? partsCount}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
          {manifest?.fileName || 'pg_backup_last.sql.gz'}
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Schemas sao lưu
          </span>
          <Layers className="h-3.5 w-3.5 text-slate-400" />
        </div>
        <p className="mt-1.5 font-mono text-xl font-bold tabular-nums text-slate-900 dark:text-slate-50">
          {schemas.length}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
          {schemas.length > 0 ? schemas.join(', ') : 'Chưa có dữ liệu'}
        </p>
      </div>
    </div>
  );
}
