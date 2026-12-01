import type { ChangeEvent, DragEvent, RefObject } from 'react';
import { File as FileIcon, Image as ImageIcon, Upload, X } from 'lucide-react';
import { formatFileSize } from '../../../utils/format';
import { isImageMimeOrName } from './uploadUtils';

interface UploadDropzoneProps {
  fileInputRef: RefObject<HTMLInputElement | null>;
  selectedFiles: File[];
  firstFilePreviewUrl: string | null;
  isDragging: boolean;
  uploading: boolean;
  onFileInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onDragOver: (event: DragEvent<HTMLDivElement>) => void;
  onDragLeave: (event: DragEvent<HTMLDivElement>) => void;
  onDrop: (event: DragEvent<HTMLDivElement>) => void;
  onRemoveFile: (index: number) => void;
}

export function UploadDropzone({
  fileInputRef,
  selectedFiles,
  firstFilePreviewUrl,
  isDragging,
  uploading,
  onFileInputChange,
  onDragOver,
  onDragLeave,
  onDrop,
  onRemoveFile,
}: UploadDropzoneProps) {
  return (
    <>
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        className={`cursor-pointer rounded-xl border-2 border-dashed px-4 py-8 text-center transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 ${
          isDragging
            ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30 scale-[1.01]'
            : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-[#090D16]/60 hover:border-blue-400 dark:hover:border-blue-600 hover:bg-blue-50/30 dark:hover:bg-blue-950/15'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={onFileInputChange}
          className="hidden"
        />
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400">
          <Upload className="h-5 w-5" />
        </div>
        <p className="mt-3 text-xs font-semibold text-slate-900 dark:text-slate-100">
          Nhấn để chọn tệp hoặc kéo thả vào đây
        </p>
        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
          Hỗ trợ tải nhiều tệp cùng lúc · Tự động sinh link công khai
        </p>
      </div>

      {selectedFiles.length > 0 && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
          {selectedFiles.map((file, index) => {
            const isImg = isImageMimeOrName(file.type, file.name);
            return (
              <div
                key={`${file.name}-${file.size}-${index}`}
                className="flex items-center justify-between gap-3 px-3 py-2.5 bg-white dark:bg-[#090D16]/50"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {index === 0 && firstFilePreviewUrl ? (
                    <img
                      src={firstFilePreviewUrl}
                      alt={file.name}
                      referrerPolicy="no-referrer"
                      className="h-9 w-9 rounded-lg object-cover border border-slate-200 dark:border-slate-800 shrink-0"
                    />
                  ) : isImg ? (
                    <ImageIcon className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  ) : (
                    <FileIcon className="h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                      {file.name}
                    </p>
                    <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveFile(index)}
                  disabled={uploading}
                  aria-label={`Bỏ chọn ${file.name}`}
                  className="cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800 dark:hover:text-red-400 disabled:opacity-50 transition-colors shrink-0"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
