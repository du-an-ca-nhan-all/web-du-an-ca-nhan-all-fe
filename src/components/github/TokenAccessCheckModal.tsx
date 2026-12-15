import { GrantSummaryBanner } from './token-access-check/GrantSummaryBanner';
import { OrgAccessTable } from './token-access-check/OrgAccessTable';
import { RepoAccessTable } from './token-access-check/RepoAccessTable';
import { TokenAccessModalFooter } from './token-access-check/TokenAccessModalFooter';
import { TokenAccessModalHeader } from './token-access-check/TokenAccessModalHeader';
import { TokenAccessSummaryTabs } from './token-access-check/TokenAccessSummaryTabs';
import { TokenAccessToolbar } from './token-access-check/TokenAccessToolbar';
import type {
  TokenAccessCheckCache,
  TokenAccessCheckModalProps,
} from './token-access-check/types';
import { useTokenAccessCheck } from './token-access-check/useTokenAccessCheck';

export type { TokenAccessCheckCache };

export function TokenAccessCheckModal(props: TokenAccessCheckModalProps) {
  const { token, onClose } = props;
  const state = useTokenAccessCheck(props);

  if (!token) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
      onClick={() => {
        if (!state.isRunning) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="token-access-check-title"
        className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <TokenAccessModalHeader
          token={token}
          isRunning={state.isRunning}
          onClose={onClose}
        />

        <TokenAccessSummaryTabs
          activeTab={state.activeTab}
          orgCount={state.normalizedOrgs.length}
          scopedRepoCount={state.scopedRepos.length}
          missingAccessOrgCount={state.missingAccessOrgs.length}
          joinedOrgCount={state.joinedOrgs.length}
          batchProgress={state.batchProgress}
          stopping={state.stopping}
          isRunning={state.isRunning}
          onSelectTab={state.handleSelectTab}
          onStopBatch={state.handleStopBatch}
          onGrantMissingOrgs={() => void state.handleGrantMissingOrgs()}
          onLeaveJoinedOrgs={() => void state.handleLeaveJoinedOrgs()}
          onCheckAllOrgs={() => void state.handleCheckAllOrgs()}
          onCheckAllRepos={() => void state.handleCheckAllRepos()}
        />

        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          <GrantSummaryBanner
            token={token}
            error={state.error}
            batchProgress={state.batchProgress}
            stopping={state.stopping}
            summary={state.summary}
          />

          <TokenAccessToolbar
            activeTab={state.activeTab}
            search={state.search}
            selectedRepoOrg={state.selectedRepoOrg}
            statusFilter={state.statusFilter}
            totalRepoCount={state.normalizedRepos.length}
            normalizedOrgs={state.normalizedOrgs}
            isRunning={state.isRunning}
            onSearchChange={state.setSearch}
            onSelectedRepoOrgChange={state.setSelectedRepoOrg}
            onStatusFilterChange={state.setStatusFilter}
          />

          {state.activeTab === 'organizations' ? (
            <OrgAccessTable
              totalOrgCount={state.normalizedOrgs.length}
              visibleOrgs={state.visibleOrgs}
              orgResults={state.orgResults}
              checkingOrgKey={state.checkingOrgKey}
              grantingOrgKey={state.grantingOrgKey}
              leavingOrgKey={state.leavingOrgKey}
              isRunning={state.isRunning}
              onCheckOrg={(orgSlug) => void state.checkSingleOrg(orgSlug)}
              onGrantOrg={(orgSlug) => void state.grantSingleOrg(orgSlug)}
              onLeaveOrg={(orgSlug) => void state.leaveSingleOrg(orgSlug)}
            />
          ) : (
            <RepoAccessTable
              scopedRepoCount={state.scopedRepos.length}
              visibleRepos={state.visibleRepos}
              repoResults={state.repoResults}
              checkingRepoKey={state.checkingRepoKey}
              isRunning={state.isRunning}
              onCheckRepo={(target) => void state.checkSingleRepo(target)}
            />
          )}
        </div>

        <TokenAccessModalFooter isRunning={state.isRunning} onClose={onClose} />
      </div>
    </div>
  );
}
