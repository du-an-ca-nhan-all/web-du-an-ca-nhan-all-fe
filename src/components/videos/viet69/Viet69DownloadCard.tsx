import { useState } from 'react';
import { Copy, Download, Terminal } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useCopyFeedback } from '../../../hooks/useCopyFeedback';
import { buildViet69DownloadUrl } from '../videoConstants';

interface Viet69DownloadCardProps {
  initialVideo?: string;
  initialGoogleUrl?: string;
  initialItag?: number;
}

export function Viet69DownloadCard({
  initialVideo = '',
  initialGoogleUrl = '',
  initialItag,
}: Viet69DownloadCardProps) {
  const { serverConfig } = useAuth();
  const { copyText } = useCopyFeedback();

  const [sourceMode, setSourceMode] = useState<'video' | 'google'>(
    initialGoogleUrl && !initialVideo ? 'google' : 'video'
  );
  const [video, setVideo] = useState(initialVideo);
  const [googleVideoUrl, setGoogleVideoUrl] = useState(initialGoogleUrl);
  const [itag, setItag] = useState(initialItag !== undefined ? String(initialItag) : '');
  const [threads, setThreads] = useState('3');
  const [filename, setFilename] = useState('');

  const parsedItag = itag.trim() ? Number(itag.trim()) : undefined;
  const parsedThreads = threads.trim() ? Math.max(1, Number(threads.trim()) || 3) : 3;

  const hasSource =
    sourceMode === 'video' ? Boolean(video.trim()) : Boolean(googleVideoUrl.trim());

  const downloadUrl = hasSource
    ? buildViet69DownloadUrl(serverConfig, {
        video: sourceMode === 'video' ? video : undefined,
        googleVideoUrl: sourceMode === 'google' ? googleVideoUrl : undefined,
        itag: Number.isFinite(parsedItag) ? parsedItag : undefined,
        threads: parsedThreads,
        filename: filename.trim() || undefined,
      })
    : '';

  const directBackendUrl = hasSource
    ? buildViet69DownloadUrl(
        serverConfig,
        {
          video: sourceMode === 'video' ? video : undefined,
          googleVideoUrl: sourceMode === 'google' ? googleVideoUrl : undefined,
          itag: Number.isFinite(parsedItag) ? parsedItag : undefined,
          threads: parsedThreads,
          filename: filename.trim() || undefined,
        },
        true
      )
    : '';

  const curlCommand = directBackendUrl
    ? `curl -L -J -O "${directBackendUrl}"`
    : '';

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Tải video trực tiếp nhiều luồng (Streaming Range)
          </h3>
          <p className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
            GET /v1/viet69/download
          </p>
        </div>
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5 text-[11px]">
          <button
            type="button"
            onClick={() => setSourceMode('video')}
            className={`cursor-pointer rounded-md px-2.5 py-1 font-medium ${
              sourceMode === 'video'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            URL / Slug Viet69
          </button>
          <button
            type="button"
            onClick={() => setSourceMode('google')}
            className={`cursor-pointer rounded-md px-2.5 py-1 font-medium ${
              sourceMode === 'google'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Google Blogger URL
          </button>
        </div>
      </div>

      {sourceMode === 'video' ? (
        <input
          type="text"
          value={video}
          onChange={(e) => setVideo(e.target.value)}
          placeholder="Nhập URL đầy đủ hoặc slug Viet69 (vd: clip-hot-sinh-vien-ha-noi)"
          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100"
        />
      ) : (
        <input
          type="url"
          value={googleVideoUrl}
          onChange={(e) => setGoogleVideoUrl(e.target.value)}
          placeholder="https://www.blogger.com/video.g?token=..."
          className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100"
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <input
          type="number"
          value={itag}
          onChange={(e) => setItag(e.target.value)}
          placeholder="itag (để trống = cao nhất)"
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100"
        />
        <input
          type="number"
          min={1}
          max={16}
          value={threads}
          onChange={(e) => setThreads(e.target.value)}
          placeholder="Số luồng (mặc định 3)"
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100"
        />
        <input
          type="text"
          value={filename}
          onChange={(e) => setFilename(e.target.value)}
          placeholder="Tên file (vd: my-video.mp4)"
          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <a
          href={hasSource ? downloadUrl : undefined}
          target="_blank"
          rel="noreferrer"
          aria-disabled={!hasSource}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium text-white transition-colors ${
            hasSource
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'pointer-events-none bg-slate-400 dark:bg-slate-700'
          }`}
        >
          <Download className="h-3.5 w-3.5" />
          Tải video ngay
        </a>
        <button
          type="button"
          disabled={!hasSource}
          onClick={() => void copyText(directBackendUrl)}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
        >
          <Copy className="h-3.5 w-3.5" />
          Copy URL tải
        </button>
        <button
          type="button"
          disabled={!hasSource}
          onClick={() => void copyText(curlCommand)}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
        >
          <Terminal className="h-3.5 w-3.5" />
          Copy curl
        </button>
      </div>
    </div>
  );
}
