import { Check, CheckCircle2, Copy, ExternalLink, Upload } from 'lucide-react';
import { formatDateTime, formatFileSize } from '../../../utils/format';
import type { UploadedHistoryEntry } from './types';
import { getPrimaryAccessUrl, isImageMimeOrName } from './uploadUtils';

interface UploadLatestCardProps {
  latestEntry: UploadedHistoryEntry | null;
  copiedKey: string | null;
  brokenPreviewIds: Record<string, boolean>;
  onCopy: (text: string, key: string) => void;
  onMarkPreviewBroken: (entryId: string) => void;
}

export function UploadLatestCard({
  latestEntry,
  copiedKey,
  brokenPreviewIds,
  onCopy,
  onMarkPreviewBroken,
}: UploadLatestCardProps) {
  if (!latestEntry) {
    return (
      <section className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] px-6 py-10 text-center">
        <Upload className="mx-auto h-5 w-5 text-slate-400" />
        <p className="mt-2 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
          Sẵn sàng tải tệp lên
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Link truy cập công khai và ảnh xem trước sẽ xuất hiện ngay tại đây sau khi tải lên.
        </p>
      </section>
    );
  }

  const latestPrimaryUrl = getPrimaryAccessUrl(latestEntry.response);
  const latestIsImage = isImageMimeOrName(
    latestEntry.mimeType,
    latestEntry.response.content?.name || latestEntry.originalFileName
  );
  const downloadUrl = latestEntry.response.content?.download_url;
  const htmlUrl = latestEntry.response.content?.html_url;
  const contentPath = latestEntry.response.content?.path;

  return (
    <section className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-white dark:bg-[#0F172A] p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <div className="min-w-0">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {latestEntry.response.content?.name || latestEntry.originalFileName}
            </h3>
            <p className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              {formatFileSize(latestEntry.fileSize)} · {formatDateTime(latestEntry.uploadedAt)}
            </p>
          </div>
        </div>
        {latestPrimaryUrl && (
          <button
            type="button"
            onClick={() => onCopy(latestPrimaryUrl, `latest-primary-${latestEntry.id}`)}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
          >
            {copiedKey === `latest-primary-${latestEntry.id}` ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Đã sao chép
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Sao chép link
              </>
            )}
          </button>
        )}
      </div>

      {latestPrimaryUrl && (
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] px-3.5 py-3 space-y-1">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {latestEntry.response.content?.domain_url
              ? 'Link truy cập công khai (Domain CDN)'
              : 'Link truy cập trực tiếp (Raw URL)'}
          </p>
          <a
            href={latestPrimaryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline break-all"
          >
            <span>{latestPrimaryUrl}</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
          </a>
        </div>
      )}

      {latestIsImage && latestPrimaryUrl && !brokenPreviewIds[latestEntry.id] && (
        <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#090D16] flex items-center justify-center max-h-56 p-2">
          <img
            src={downloadUrl || latestPrimaryUrl}
            alt={latestEntry.response.content?.name || latestEntry.originalFileName}
            referrerPolicy="no-referrer"
            onError={() => onMarkPreviewBroken(latestEntry.id)}
            className="max-h-52 w-auto rounded object-contain"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-[11px]">
        {downloadUrl && (
          <button
            type="button"
            onClick={() => onCopy(downloadUrl, `raw-${latestEntry.id}`)}
            className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            {copiedKey === `raw-${latestEntry.id}` ? (
              <Check className="h-3 w-3 text-emerald-600" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            Copy Raw URL
          </button>
        )}
        {htmlUrl && (
          <a
            href={htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Xem trên GitHub
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
        {contentPath && (
          <span className="ml-auto font-mono text-slate-400 dark:text-slate-500 truncate max-w-[220px]">
            {contentPath}
          </span>
        )}
      </div>
    </section>
  );
}
