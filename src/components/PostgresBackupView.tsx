import { PostgresRestoreModal } from './PostgresRestoreModal';
import { BackupActionResults } from './postgres/BackupActionResults';
import { BackupMetricsStrip } from './postgres/BackupMetricsStrip';
import { BackupSourceFilter } from './postgres/BackupSourceFilter';
import { ManifestChunksList } from './postgres/ManifestChunksList';
import { usePostgresBackup } from './postgres/usePostgresBackup';

interface PostgresBackupViewProps {
  onAuthFailure: (message: string) => void;
}

export function PostgresBackupView({ onAuthFailure }: PostgresBackupViewProps) {
  const {
    showSourceFilter,
    setShowSourceFilter,
    repository,
    setRepository,
    branch,
    setBranch,
    folderPath,
    setFolderPath,
    hasCustomSource,
    manifest,
    loadingManifest,
    manifestError,
    backingUp,
    backupResult,
    setBackupResult,
    backupError,
    restoreModalOpen,
    setRestoreModalOpen,
    restoreResult,
    setRestoreResult,
    copiedKey,
    copyText,
    parts,
    schemas,
    loadManifest,
    handleApplySourceFilter,
    handleResetSourceFilter,
    handleTriggerBackup,
  } = usePostgresBackup({ onAuthFailure });

  return (
    <div className="space-y-5">
      <BackupMetricsStrip manifest={manifest} partsCount={parts.length} schemas={schemas} />

      <BackupSourceFilter
        showSourceFilter={showSourceFilter}
        hasCustomSource={hasCustomSource}
        repository={repository}
        branch={branch}
        folderPath={folderPath}
        loadingManifest={loadingManifest}
        backingUp={backingUp}
        onToggleSourceFilter={() => setShowSourceFilter((prev) => !prev)}
        onRepositoryChange={setRepository}
        onBranchChange={setBranch}
        onFolderPathChange={setFolderPath}
        onReloadManifest={() => void loadManifest()}
        onOpenRestoreModal={() => setRestoreModalOpen(true)}
        onTriggerBackup={() => void handleTriggerBackup()}
        onApplySourceFilter={handleApplySourceFilter}
        onResetSourceFilter={handleResetSourceFilter}
      />

      <BackupActionResults
        backupResult={backupResult}
        restoreResult={restoreResult}
        backupError={backupError}
        onDismissBackupResult={() => setBackupResult(null)}
        onDismissRestoreResult={() => setRestoreResult(null)}
      />

      <ManifestChunksList
        manifest={manifest}
        loadingManifest={loadingManifest}
        manifestError={manifestError}
        backingUp={backingUp}
        parts={parts}
        schemas={schemas}
        copiedKey={copiedKey}
        onCopy={(value) => void copyText(value)}
        onRetryLoad={() => void loadManifest()}
        onTriggerBackup={() => void handleTriggerBackup()}
      />

      <PostgresRestoreModal
        open={restoreModalOpen}
        manifest={manifest}
        defaultSource={{ repository, branch, folderPath }}
        onClose={() => setRestoreModalOpen(false)}
        onRestored={(res) => setRestoreResult(res)}
        onAuthFailure={onAuthFailure}
      />
    </div>
  );
}
