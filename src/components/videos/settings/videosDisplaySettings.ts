export type VideoImageDisplayMode = 'original' | 'fake';

export interface VideosManageSettings {
  imageDisplayMode: VideoImageDisplayMode;
  customFakeImageUrl: string;
}

const STORAGE_KEY = 'admin-fe:videos-manage:settings:v1';

export const DEFAULT_VIDEOS_SETTINGS: VideosManageSettings = {
  imageDisplayMode: 'fake',
  customFakeImageUrl: '',
};

const FAKE_PALETTES: ReadonlyArray<readonly [string, string, string]> = [
  ['#1E293B', '#334155', '#94A3B8'],
  ['#1E1B4B', '#312E81', '#A5B4FC'],
  ['#0F172A', '#1E3A8A', '#93C5FD'],
  ['#042F2E', '#115E59', '#5EEAD4'],
  ['#172554', '#1D4ED8', '#BFDBFE'],
  ['#2E1065', '#5B21B6', '#C4B5FD'],
];

function hashSeed(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildFakeVideoThumbnailDataUrl(seed = 'video'): string {
  const normalizedSeed = seed.trim() || 'video';
  const [startColor, endColor, accentColor] =
    FAKE_PALETTES[hashSeed(normalizedSeed) % FAKE_PALETTES.length];
  const shortTag = escapeXml(
    normalizedSeed.length > 26 ? `${normalizedSeed.slice(0, 23)}...` : normalizedSeed
  );

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">`,
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">`,
    `<stop offset="0%" stop-color="${startColor}"/>`,
    `<stop offset="100%" stop-color="${endColor}"/>`,
    `</linearGradient></defs>`,
    `<rect width="640" height="360" fill="url(#g)"/>`,
    `<circle cx="320" cy="156" r="46" fill="rgba(255,255,255,0.12)" stroke="${accentColor}" stroke-width="2"/>`,
    `<polygon points="308,136 308,176 344,156" fill="${accentColor}"/>`,
    `<text x="320" y="236" text-anchor="middle" fill="#F8FAFC" font-family="ui-sans-serif,system-ui,sans-serif" font-size="18" font-weight="600">SAFE PREVIEW</text>`,
    `<text x="320" y="262" text-anchor="middle" fill="${accentColor}" font-family="ui-monospace,monospace" font-size="13">${shortTag}</text>`,
    `</svg>`,
  ].join('');

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function resolveVideoImageSrc(
  originalUrl: string | null | undefined,
  settings: VideosManageSettings,
  seed?: string
): { src: string | null; isFake: boolean } {
  const cleanOriginal = (originalUrl || '').trim();
  if (!cleanOriginal) {
    return { src: null, isFake: false };
  }
  if (settings.imageDisplayMode === 'fake') {
    const customUrl = settings.customFakeImageUrl.trim();
    return {
      src: customUrl || buildFakeVideoThumbnailDataUrl(seed || cleanOriginal),
      isFake: true,
    };
  }
  return { src: cleanOriginal, isFake: false };
}

export function loadVideosManageSettings(): VideosManageSettings {
  if (typeof window === 'undefined') return DEFAULT_VIDEOS_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_VIDEOS_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<VideosManageSettings>;
    return {
      imageDisplayMode: parsed.imageDisplayMode === 'original' ? 'original' : 'fake',
      customFakeImageUrl:
        typeof parsed.customFakeImageUrl === 'string' ? parsed.customFakeImageUrl : '',
    };
  } catch (err) {
    console.warn('Failed to load videos-manage settings:', err);
    return DEFAULT_VIDEOS_SETTINGS;
  }
}

export function saveVideosManageSettings(settings: VideosManageSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (err) {
    console.warn('Failed to save videos-manage settings:', err);
  }
}
