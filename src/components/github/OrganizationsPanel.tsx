import { AlertCircle } from 'lucide-react';
import { OrgAutoInviteModal } from './OrgAutoInviteModal';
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
  onJumpToOrgRepos,
  onAuthFailure,
}: OrganizationsPanelProps) {
  const {
    search,
    setSearch,
    actionError,
    inviteModalOpen,
    inviteInitialOrg,
    openInviteModal,
    closeInviteModal,
    activeTokens,
    activeTokenUsernames,
    repoCountByOrg,
    allOrgSlugs,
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
          activeTokens={activeTokens}
          pullTokenId={pullTokenId}
          onPullTokenChange={setPullTokenId}
          pullingAll={pullingAll}
          stoppingPull={stoppingPull}
          pullingOrgSlug={pullingOrgSlug}
          syncSummary={syncSummary}
          allOrgCount={allOrgSlugs.length}
          organizationsCount={organizations.length}
          onStopBatchPull={handleStopBatchPull}
          onPullAllOrgs={() =>
            void handlePullBatchOrgs(
              allOrgSlugs,
              `Toàn bộ ${allOrgSlugs.length} Organization`
            )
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
              return (
                <OrganizationCard
                  key={slug}
                  orgItem={orgItem}
                  repoCount={repoCountByOrg.get(slug.toLowerCase()) ?? 0}
                  activeTokenUsernames={activeTokenUsernames}
                  pullingAll={pullingAll}
                  pullingOrgSlug={pullingOrgSlug}
                  confirmRemoveKey={confirmRemoveKey}
                  removingKey={removingKey}
                  isManualRemoveOpen={manualRemoveOrg === slug}
                  manualRemoveUsername={manualRemoveUsername}
                  onJumpToOrgRepos={onJumpToOrgRepos}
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
    </div>
  );
}
