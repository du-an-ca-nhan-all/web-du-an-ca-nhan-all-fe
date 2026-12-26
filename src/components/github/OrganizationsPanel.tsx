import { AlertCircle } from 'lucide-react';
import { OrgAutoInviteModal } from './OrgAutoInviteModal';
import { DeleteConfirmModal } from './existence/DeleteConfirmModal';
import { ExistenceCheckBanner } from './existence/ExistenceCheckBanner';
import { BatchPullProgressBanner } from './organizations/BatchPullProgressBanner';
import { OrganizationCard } from './organizations/OrganizationCard';
import { OrganizationsEmptyState } from './organizations/OrganizationsEmptyState';
import { OrganizationsToolbar } from './organizations/OrganizationsToolbar';
import { UnsyncedOrgsCallout } from './organizations/UnsyncedOrgsCallout';
import type { OrganizationsPanelProps } from './organizations/types';
import { useOrganizationsPanel } from './organizations/useOrganizationsPanel';

export function OrganizationsPanel({
  organizations,
  repositories,
  tokens,
  error,
  onRefreshOrganizations,
  onRefreshRepositories,
  onJumpToOrgRepos,
  onAuthFailure,
}: OrganizationsPanelProps) {
  const {
    search,
    setSearch,
    existenceFilter,
    setExistenceFilter,
    actionError,
    inviteModalOpen,
    inviteInitialOrg,
    openInviteModal,
    closeInviteModal,
    activeTokens,
    activeTokenUsernames,
    repoCountByOrg,
    allOrgSlugs,
    deletedOrgs,
    flaggedOrgs,
    unsyncedOrgSlugs,
    unsyncedCount,
    visibleOrgs,
    pullTokenId,
    setPullTokenId,
    pullingAll,
    stoppingPull,
    pullingOrgSlug,
    syncSummary,
    setSyncSummary,
    handleStopBatchPull,
    handlePullBatchOrgs,
    handlePullSingleOrg,
    checkingAllOrgs,
    stoppingCheck,
    checkingOrgSlug,
    checkSummary,
    setCheckSummary,
    handleStopOrgCheck,
    handleCheckSingleOrg,
    handleCheckBatchOrgs,
    deleteTarget,
    deletingOrg,
    requestDeleteSingleOrg,
    requestDeleteOrgsByStatus,
    cancelDeleteOrg,
    confirmDeleteOrg,
    confirmRemoveKey,
    setConfirmRemoveKey,
    removingKey,
    manualRemoveOrg,
    manualRemoveUsername,
    setManualRemoveUsername,
    toggleManualRemove,
    closeManualRemove,
    handleRemoveMember,
    handleManualRemoveSubmit,
  } = useOrganizationsPanel({
    organizations,
    repositories,
    tokens,
    onRefreshOrganizations,
    onRefreshRepositories,
    onAuthFailure,
  });

  return (
    <div className="space-y-4">
      <UnsyncedOrgsCallout
        unsyncedCount={unsyncedCount}
        pullingAll={pullingAll}
        isAnyPulling={pullingAll || Boolean(pullingOrgSlug)}
        onPullUnsynced={() =>
          void handlePullBatchOrgs(
            unsyncedOrgSlugs,
            `${unsyncedCount} Organization chưa đồng bộ`
          )
        }
      />

      {checkSummary && (
        <ExistenceCheckBanner
          summary={checkSummary}
          checking={checkingAllOrgs}
          stopping={stoppingCheck}
          onStop={handleStopOrgCheck}
          onDismiss={() => setCheckSummary(null)}
        />
      )}

      {syncSummary && (
        <BatchPullProgressBanner
          syncSummary={syncSummary}
          pullingAll={pullingAll}
          stoppingPull={stoppingPull}
          onStopPull={handleStopBatchPull}
          onDismiss={() => setSyncSummary(null)}
        />
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
        <OrganizationsToolbar
          search={search}
          onSearchChange={setSearch}
          existenceFilter={existenceFilter}
          onExistenceFilterChange={setExistenceFilter}
          visibleCount={visibleOrgs.length}
          deletedOrgsCount={deletedOrgs.length}
          flaggedOrgsCount={flaggedOrgs.length}
          activeTokens={activeTokens}
          pullTokenId={pullTokenId}
          onPullTokenChange={setPullTokenId}
          pullingAll={pullingAll}
          stoppingPull={stoppingPull}
          pullingOrgSlug={pullingOrgSlug}
          syncSummary={syncSummary}
          checkingAllOrgs={checkingAllOrgs}
          stoppingCheck={stoppingCheck}
          checkingOrgSlug={checkingOrgSlug}
          checkSummary={checkSummary}
          allOrgCount={allOrgSlugs.length}
          organizationsCount={organizations.length}
          onStopBatchPull={handleStopBatchPull}
          onPullAllOrgs={() =>
            void handlePullBatchOrgs(
              allOrgSlugs,
              `Toàn bộ ${allOrgSlugs.length} Organization`
            )
          }
          onStopBatchCheck={handleStopOrgCheck}
          onCheckAllOrgs={() =>
            void handleCheckBatchOrgs(
              allOrgSlugs,
              `Toàn bộ ${allOrgSlugs.length} Organization`
            )
          }
          onDeleteAllDeletedOrgs={() =>
            requestDeleteOrgsByStatus(deletedOrgs, 'DELETED')
          }
          onDeleteAllFlaggedOrgs={() =>
            requestDeleteOrgsByStatus(flaggedOrgs, 'FLAGGED')
          }
          onOpenInviteModal={() => openInviteModal(null)}
          onRefreshOrganizations={onRefreshOrganizations}
        />

        {(error || actionError) && (
          <div
            role="alert"
            className="mx-5 my-4 flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{actionError || error}</span>
          </div>
        )}

        {visibleOrgs.length === 0 ? (
          <OrganizationsEmptyState hasOrganizations={organizations.length > 0} />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {visibleOrgs.map((orgItem) => {
              const slug = (orgItem.org || '').trim();
              const count = orgItem.repoCount ?? repoCountByOrg.get(slug.toLowerCase()) ?? 0;
              return (
                <OrganizationCard
                  key={slug}
                  orgItem={orgItem}
                  repoCount={count}
                  activeTokenUsernames={activeTokenUsernames}
                  pullingAll={pullingAll}
                  pullingOrgSlug={pullingOrgSlug}
                  checkingAllOrgs={checkingAllOrgs}
                  checkingOrgSlug={checkingOrgSlug}
                  confirmRemoveKey={confirmRemoveKey}
                  removingKey={removingKey}
                  isManualRemoveOpen={manualRemoveOrg === slug}
                  manualRemoveUsername={manualRemoveUsername}
                  onJumpToOrgRepos={onJumpToOrgRepos}
                  onCheckSingleOrg={(orgSlug) => void handleCheckSingleOrg(orgSlug)}
                  onRequestDeleteOrg={requestDeleteSingleOrg}
                  onPullSingleOrg={(orgSlug) => void handlePullSingleOrg(orgSlug)}
                  onOpenInvite={(orgSlug) => openInviteModal(orgSlug)}
                  onToggleManualRemove={toggleManualRemove}
                  onManualRemoveUsernameChange={setManualRemoveUsername}
                  onManualRemoveSubmit={handleManualRemoveSubmit}
                  onCloseManualRemove={closeManualRemove}
                  onRequestRemoveMember={setConfirmRemoveKey}
                  onConfirmRemoveMember={(orgSlug, username) =>
                    void handleRemoveMember(orgSlug, username)
                  }
                  onCancelRemoveMember={() => setConfirmRemoveKey(null)}
                />
              );
            })}
          </div>
        )}
      </section>

      <OrgAutoInviteModal
        open={inviteModalOpen}
        initialOrg={inviteInitialOrg}
        organizations={organizations}
        tokens={tokens}
        onClose={closeInviteModal}
        onInvited={() => onRefreshOrganizations()}
        onAuthFailure={onAuthFailure}
      />

      <DeleteConfirmModal
        target={deleteTarget}
        deleting={deletingOrg}
        onCancel={cancelDeleteOrg}
        onConfirm={() => void confirmDeleteOrg()}
      />
    </div>
  );
}
