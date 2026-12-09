import { useMemo } from 'react';
import { AlertCircle, Building2, Download, Loader2, X } from 'lucide-react';
import type {
  GitHubImportOrganizationsResponse,
  GitHubTokenResponse,
} from '../../api';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { BatchPullProgressBanner } from './organizations/BatchPullProgressBanner';
import { ImportOrgListItem } from './import-orgs/ImportOrgListItem';
import { ImportedOrgsPullBar } from './import-orgs/ImportedOrgsPullBar';
import { ImportOrgsToolbar } from './import-orgs/ImportOrgsToolbar';
import { ImportResultSummary } from './import-orgs/ImportResultSummary';
import { useImportOrgs } from './import-orgs/useImportOrgs';
import { useImportOrgsMemberPull } from './import-orgs/useImportOrgsMemberPull';

interface ImportOrgsModalProps {
  token: GitHubTokenResponse | null;
  onClose: () => void;
  onImported: (result: GitHubImportOrganizationsResponse) => void;
  onMembersPulled?: () => void;
  onAuthFailure: (message: string) => void;
}

export function ImportOrgsModal({
  token,
  onClose,
  onImported,
  onMembersPulled,
  onAuthFailure,
}: ImportOrgsModalProps) {
  const {
    orgs,
    loading,
    error,
    search,
    setSearch,
    filter,
    setFilter,
    selectedOrgs,
    importing,
    importError,
    importResult,
    unimportedOrgs,
    importedCount,
    visibleOrgs,
    loadAccessibleOrgs,
    toggleOrg,
    handleSelectAllVisibleUnimported,
    handleClearSelection,
    handleImport,
  } = useImportOrgs({
    token,
    onImported,
    onAuthFailure,
  });

  const tokenId = token?.id || '';
  const tokenLabel = token
    ? token.accountUsername
      ? `@${token.accountUsername}`
      : token.accountName || token.tokenPreview || token.id || ''
    : '';

  const {
    pullingAll: pullingAllMembers,
    stoppingPull: stoppingPullMembers,
    pullingOrgSlug,
    pullSummary,
    setPullSummary,
    pullResultsByOrg,
    pullError,
    handleStopBatchPull,
    handlePullBatchOrgs,
    handlePullSingleOrg,
  } = useImportOrgsMemberPull({
    tokenId,
    tokenLabel,
    onMembersPulled,
    onAuthFailure,
  });

  const importedOrgSlugs = useMemo(
    () => orgs.filter((o) => Boolean(o.org) && Boolean(o.imported)).map((o) => o.org!),
    [orgs]
  );

  const visibleImportedOrgSlugs = useMemo(
    () => visibleOrgs.filter((o) => Boolean(o.org) && Boolean(o.imported)).map((o) => o.org!),
    [visibleOrgs]
  );

  const isSearchScoped = Boolean(search.trim()) && filter !== 'not_imported';
  const pullTargetSlugs = isSearchScoped ? visibleImportedOrgSlugs : importedOrgSlugs;
  const isBusy = importing || pullingAllMembers || Boolean(pullingOrgSlug);
  const combinedError = importError || pullError || error;

  useEscapeKey(Boolean(token) && !isBusy, onClose);

  if (!token) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
      onClick={() => {
        if (!isBusy) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="import-orgs-modal-title"
        className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0" />
              <h3
                id="import-orgs-modal-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
              >
                Import Organizations · {tokenLabel}
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 truncate">
              Chọn các GitHub Organization muốn đồng bộ vào hệ thống hoặc pull danh sách thành viên bằng token này
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Đóng hộp thoại"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-50 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Toolbar */}
        <ImportOrgsToolbar
          search={search}
          onSearchChange={setSearch}
          filter={filter}
          onFilterChange={setFilter}
          totalCount={orgs.length}
          unimportedCount={unimportedOrgs.length}
          importedCount={importedCount}
          loading={loading}
          importing={isBusy}
          onRefresh={() => void loadAccessibleOrgs()}
        />

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {importResult && <ImportResultSummary result={importResult} />}

          {!loading && importedOrgSlugs.length > 0 && (
            <ImportedOrgsPullBar
              tokenLabel={tokenLabel}
              targetCount={pullTargetSlugs.length}
              totalImportedCount={importedOrgSlugs.length}
              isFiltered={isSearchScoped}
              pullingAll={pullingAllMembers}
              stoppingPull={stoppingPullMembers}
              disabled={isBusy || !tokenId}
              pullSummary={pullSummary}
              onPullAllImported={() =>
                void handlePullBatchOrgs(
                  pullTargetSlugs,
                  `${pullTargetSlugs.length} Organization đã import`
                )
              }
              onStopPull={handleStopBatchPull}
            />
          )}

          {pullSummary && (
            <BatchPullProgressBanner
              syncSummary={pullSummary}
              pullingAll={pullingAllMembers}
              stoppingPull={stoppingPullMembers}
              onStopPull={handleStopBatchPull}
              onDismiss={() => setPullSummary(null)}
            />
          )}

          {combinedError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-900 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{combinedError}</span>
            </div>
          )}

          {/* Selection bar */}
          {!loading && unimportedOrgs.length > 0 && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-slate-600 dark:text-slate-400">
                Đã chọn{' '}
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                  {selectedOrgs.size}
                </span>{' '}
                / {unimportedOrgs.length} organization chưa import
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleSelectAllVisibleUnimported}
                  className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-50"
                >
                  Chọn tất cả chưa import
                </button>
                {selectedOrgs.size > 0 && (
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={handleClearSelection}
                    className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 disabled:opacity-50"
                  >
                    Bỏ chọn
                  </button>
                )}
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 text-xs text-slate-500 dark:text-slate-400 gap-2.5">
              <Loader2 className="h-5 w-5 animate-spin text-blue-600 dark:text-blue-400" />
              <span>Đang truy vấn danh sách organizations từ GitHub (/user/orgs)...</span>
            </div>
          ) : visibleOrgs.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 dark:border-slate-800 py-10 px-4 text-center">
              <Building2 className="mx-auto h-5 w-5 text-slate-400" />
              <p className="mt-2 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                {orgs.length === 0
                  ? 'Token không có quyền truy cập organization nào'
                  : 'Không có organization nào khớp bộ lọc'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {orgs.length === 0
                  ? 'Kiểm tra quyền read:org của token trên GitHub rồi thử tải lại.'
                  : 'Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
              {visibleOrgs.map((item) => {
                const slug = item.org || '';
                const isSelected = slug ? selectedOrgs.has(slug) : false;

                return (
                  <ImportOrgListItem
                    key={slug || item.githubOrgId}
                    item={item}
                    isSelected={isSelected}
                    isBusy={isBusy || !tokenId}
                    isPullingThis={Boolean(slug) && pullingOrgSlug === slug}
                    pullResult={slug ? pullResultsByOrg[slug] : undefined}
                    tokenLabel={tokenLabel}
                    onToggle={toggleOrg}
                    onPullMembers={(orgSlug) => void handlePullSingleOrg(orgSlug)}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-3.5">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Chỉ các organization được tích chọn mới được lưu vào hệ thống.
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={() => void handleImport()}
              disabled={isBusy || selectedOrgs.size === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2 text-xs font-medium text-white disabled:opacity-50 transition-colors"
            >
              {importing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              {importing
                ? 'Đang import...'
                : `Import ${selectedOrgs.size > 0 ? `${selectedOrgs.size} ` : ''}Organization`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
