import { ImageOff } from 'lucide-react';
import { resolveVideoImageSrc } from './videosDisplaySettings';
import { useVideosSettings } from './VideosSettingsContext';

interface VideoThumbnailImageProps {
  src?: string | null;
  alt: string;
  seed?: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  showFakeBadge?: boolean;
}

export function VideoThumbnailImage({
  src,
  alt,
  seed,
  className = 'h-full w-full object-cover',
  loading,
  showFakeBadge = true,
}: VideoThumbnailImageProps) {
  const { settings } = useVideosSettings();
  const resolved = resolveVideoImageSrc(src, settings, seed || alt);

  if (!resolved.src) {
    return (
      <div className="flex h-full w-full items-center justify-center text-slate-400">
        <ImageOff className="h-7 w-7" />
      </div>
    );
  }

  return (
    <>
      <img src={resolved.src} alt={alt} loading={loading} className={className} />
      {resolved.isFake && showFakeBadge && (
        <span className="pointer-events-none absolute left-2 top-2 rounded bg-slate-900/80 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-100">
          Ảnh fake
        </span>
      )}
    </>
  );
}
