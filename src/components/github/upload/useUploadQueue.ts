import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { isImageMimeOrName } from './uploadUtils';

interface UseUploadQueueOptions {
  onPasteNotify: (count: number, firstFileName: string) => void;
  onClearError: () => void;
}

export function useUploadQueue({ onPasteNotify, onClearError }: UseUploadQueueOptions) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const firstFilePreviewUrl = useMemo(() => {
    const first = selectedFiles[0];
    if (!first || !isImageMimeOrName(first.type, first.name)) return null;
    return URL.createObjectURL(first);
  }, [selectedFiles]);

  useEffect(() => {
    return () => {
      if (firstFilePreviewUrl) {
        URL.revokeObjectURL(firstFilePreviewUrl);
      }
    };
  }, [firstFilePreviewUrl]);

  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }
      const files = Array.from(event.clipboardData?.files || []);
      if (files.length > 0) {
        onClearError();
        setSelectedFiles((prev) => [...prev, ...files]);
        onPasteNotify(files.length, files[0].name || 'clipboard-file');
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [onClearError, onPasteNotify]);

  const addFiles = useCallback(
    (incoming: FileList | File[]) => {
      const list = Array.from(incoming);
      if (list.length === 0) return;
      onClearError();
      setSelectedFiles((prev) => [...prev, ...list]);
    },
    [onClearError]
  );

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      addFiles(event.target.files);
      event.target.value = '';
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    if (event.dataTransfer.files) {
      addFiles(event.dataTransfer.files);
    }
  };

  const removeSelectedFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  return {
    fileInputRef,
    selectedFiles,
    setSelectedFiles,
    firstFilePreviewUrl,
    isDragging,
    handleFileInputChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    removeSelectedFile,
  };
}
