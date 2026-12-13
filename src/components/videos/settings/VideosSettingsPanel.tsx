import { Eye, EyeOff, Image as ImageIcon, RotateCcw, Shield } from 'lucide-react';
import {
  buildFakeVideoThumbnailDataUrl,
  type VideoImageDisplayMode,
} from './videosDisplaySettings';
import { useVideosSettings } from './VideosSettingsContext';

export function VideosSettingsPanel() {
  const {
    settings,
    setImageDisplayMode,
    setCustomFakeImageUrl,
    resetSettings,
  } = useVideosSettings();

  const isFakeMode = settings.imageDisplayMode === 'fake';
  const previewFakeSrc =
    settings.customFakeImageUrl.trim() || buildFakeVideoThumbnailDataUrl('clip-mau-preview');

  const options: ReadonlyArray<{
    mode: VideoImageDisplayMode;
    title: string;
    description: string;
    icon: typeof Eye;
  }> = [
    {
      mode: 'original',
      title: 'Hiển thị ảnh gốc của video',
      description:
        'Tải và hiển thị trực tiếp ảnh đại diện (imageUrl / thumbnailUrl) gốc của video ở Kho video, Video Inspector và Viet69 Explorer.',
      icon: Eye,
    },
    {
      mode: 'fake',
      title: 'Hiển thị ảnh fake (ẩn ảnh gốc)',
      description:
        'Thay thế toàn bộ thumbnail trong Videos Manage bằng ảnh giả an toàn và không gửi yêu cầu tải ảnh gốc.',
      icon: EyeOff,
    },
  ];

  return (
    <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              Cài đặt hiển thị Videos Manage
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Áp dụng riêng cho phân hệ Videos Manage và lưu tự động trên trình duyệt này.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={resetSettings}
          className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Khôi phục mặc định
        </button>
      </div>

      <div className="p-5 space-y-6">
        <div className="space-y-3">
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Chế độ hiển thị ảnh đại diện video
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {options.map((opt) => {
              const Icon = opt.icon;
              const selected = settings.imageDisplayMode === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setImageDisplayMode(opt.mode)}
                  className={`cursor-pointer text-left rounded-xl border p-4 transition-colors space-y-1.5 ${
                    selected
                      ? 'border-blue-600 bg-blue-50/60 dark:border-blue-500 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-[#090D16]/50 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      <Icon
                        className={`h-4 w-4 ${
                          selected
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      />
                      {opt.title}
                    </span>
                    <span
                      className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                        selected
                          ? 'border-blue-600 dark:border-blue-400'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {selected && (
                        <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
                      )}
                    </span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                    {opt.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <div className="lg:col-span-3 space-y-2">
            <label
              htmlFor="videos-custom-fake-image-url"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              <ImageIcon className="h-3.5 w-3.5 text-slate-400" />
              URL ảnh fake tùy chỉnh (không bắt buộc)
            </label>
            <input
              id="videos-custom-fake-image-url"
              type="url"
              value={settings.customFakeImageUrl}
              onChange={(e) => setCustomFakeImageUrl(e.target.value)}
              placeholder="Để trống để dùng ảnh SVG fake mặc định (tải tức thì, không cần mạng)"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#090D16] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-[#090D16] focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Khi chọn chế độ <strong>Ảnh fake</strong>, nếu có nhập URL tại đây hệ thống sẽ hiển thị
              ảnh đó cho toàn bộ video; nếu để trống sẽ tự sinh ảnh cover an toàn theo mã video.
            </p>
          </div>

          <div className="lg:col-span-2 space-y-1.5">
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
              Xem trước ảnh fake
            </p>
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
              <img
                src={previewFakeSrc}
                alt="Xem trước ảnh fake"
                className="h-full w-full object-cover"
              />
              <span
                className={`absolute left-2 top-2 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                  isFakeMode
                    ? 'bg-emerald-600/90 text-white'
                    : 'bg-slate-900/75 text-slate-200'
                }`}
              >
                {isFakeMode ? 'Đang áp dụng Ảnh fake' : 'Đang dùng Ảnh gốc'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
