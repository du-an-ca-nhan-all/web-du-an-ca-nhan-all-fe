import { AlertCircle, Loader2, Upload } from 'lucide-react';
import type { UploadFilePanelProps } from './upload/types';
import { UploadDropzone } from './upload/UploadDropzone';
import { UploadHistoryList } from './upload/UploadHistoryList';
import { UploadLatestCard } from './upload/UploadLatestCard';
import { UploadOptionsForm } from './upload/UploadOptionsForm';
import { useUploadFile } from './upload/useUploadFile';

export function UploadFilePanel({ repos, activeOrg, onAuthFailure }: UploadFilePanelProps) {
  const {
    fileInputRef,
    selectedFiles,
    firstFilePreviewUrl,
    isDragging,
    showOptions,
    setShowOptions,
    useCustomRepo,
    setUseCustomRepo,
    selectedRepo,
    setSelectedRepo,
    customRepo,
    setCustomRepo,
    folderPath,
    setFolderPath,
    commitMessage,
    setCommitMessage,
    randomFileName,
    setRandomFileName,
    uploading,
    uploadProgress,
    uploadError,
    history,
    latestEntry,
    setLatestEntry,
    copiedKey,
    brokenPreviewIds,
    repoOptions,
    activeRepoSummary,
    activePathSummary,
    handleFileInputChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    removeSelectedFile,
    handleCopy,
    handleUploadSubmit,
    handleClearHistory,
    handleRemoveHistoryItem,
    markPreviewBroken,
  } = useUploadFile({ repos, activeOrg, onAuthFailure });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <section className="xl:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 space-y-4">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Tải tệp lên CDN GitHub
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Kéo thả, chọn tệp hoặc dán trực tiếp bằng{' '}
            <kbd className="rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 px-1 py-0.5 font-mono text-[10px]">
              Ctrl+V
            </kbd>
          </p>
        </div>

        {uploadError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-900 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}

        <form onSubmit={handleUploadSubmit} className="space-y-4">
          <UploadDropzone
            fileInputRef={fileInputRef}
            selectedFiles={selectedFiles}
            firstFilePreviewUrl={firstFilePreviewUrl}
            isDragging={isDragging}
            uploading={uploading}
            onFileInputChange={handleFileInputChange}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onRemoveFile={removeSelectedFile}
          />

          <UploadOptionsForm
            showOptions={showOptions}
            onToggleOptions={() => setShowOptions((prev) => !prev)}
            repoOptions={repoOptions}
            useCustomRepo={useCustomRepo}
            onToggleCustomRepo={() => setUseCustomRepo((prev) => !prev)}
            selectedRepo={selectedRepo}
            onSelectRepo={setSelectedRepo}
            customRepo={customRepo}
            onChangeCustomRepo={setCustomRepo}
            folderPath={folderPath}
            onChangeFolderPath={setFolderPath}
            commitMessage={commitMessage}
            onChangeCommitMessage={setCommitMessage}
            randomFileName={randomFileName}
            onChangeRandomFileName={setRandomFileName}
            activeRepoSummary={activeRepoSummary}
            activePathSummary={activePathSummary}
          />

          <button
            type="submit"
            disabled={uploading || selectedFiles.length === 0}
            className="cursor-pointer w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2.5 text-xs font-medium text-white shadow-xs disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploading && uploadProgress
              ? `Đang tải lên (${uploadProgress.current}/${uploadProgress.total})...`
              : selectedFiles.length > 1
                ? `Tải lên ${selectedFiles.length} tệp`
                : 'Tải lên & Lấy link'}
          </button>
        </form>
      </section>

      <div className="xl:col-span-7 space-y-5">
        <UploadLatestCard
          latestEntry={latestEntry}
          copiedKey={copiedKey}
          brokenPreviewIds={brokenPreviewIds}
          onCopy={(text, key) => void handleCopy(text, key)}
          onMarkPreviewBroken={markPreviewBroken}
        />

        <UploadHistoryList
          history={history}
          latestEntryId={latestEntry?.id ?? null}
          copiedKey={copiedKey}
          onSelectEntry={setLatestEntry}
          onCopy={(text, key) => void handleCopy(text, key)}
          onRemoveItem={handleRemoveHistoryItem}
          onClearHistory={handleClearHistory}
        />
      </div>
    </div>
  );
}
