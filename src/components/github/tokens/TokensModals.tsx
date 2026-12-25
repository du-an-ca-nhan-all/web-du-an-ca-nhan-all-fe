import type {
  GitHubTokenResponse,
  GitHubOrganizationResponse,
  RepositoryEntity,
} from '../../../api';
import { AddTokenModal } from '../AddTokenModal';
import { ImportOrgsModal } from '../ImportOrgsModal';
import { InviteOrgMemberModal } from '../InviteOrgMemberModal';
import { OrgInvitationsModal } from '../OrgInvitationsModal';
import {
  TokenAccessCheckModal,
  type TokenAccessCheckCache,
} from '../TokenAccessCheckModal';

interface TokensModalsProps {
  tokens: GitHubTokenResponse[];
  organizations: GitHubOrganizationResponse[];
  repositories: RepositoryEntity[];
  addModalOpen: boolean;
  importTargetToken: GitHubTokenResponse | null;
  inviteFromToken: GitHubTokenResponse | null;
  invitationsTargetToken: GitHubTokenResponse | null;
  accessCheckTargetToken: GitHubTokenResponse | null;
  accessCheckCaches: Record<string, TokenAccessCheckCache>;
  onCloseAddModal: () => void;
  onCloseImportModal: () => void;
  onCloseInviteModal: () => void;
  onCloseInvitationsModal: () => void;
  onCloseAccessCheckModal: () => void;
  onRefreshTokens: () => void;
  onOrganizationsChanged: () => void;
  onPendingCountUpdated: (tokenId: string, pendingCount: number) => void;
  onAccessCacheUpdated: (tokenId: string, cache: TokenAccessCheckCache) => void;
  onAuthFailure: (message: string) => void;
}

export function TokensModals({
  tokens,
  organizations,
  repositories,
  addModalOpen,
  importTargetToken,
  inviteFromToken,
  invitationsTargetToken,
  accessCheckTargetToken,
  accessCheckCaches,
  onCloseAddModal,
  onCloseImportModal,
  onCloseInviteModal,
  onCloseInvitationsModal,
  onCloseAccessCheckModal,
  onRefreshTokens,
  onOrganizationsChanged,
  onPendingCountUpdated,
  onAccessCacheUpdated,
  onAuthFailure,
}: TokensModalsProps) {
  return (
    <>
      <AddTokenModal
        open={addModalOpen}
        onClose={onCloseAddModal}
        onCreated={onRefreshTokens}
        onAuthFailure={onAuthFailure}
      />

      <ImportOrgsModal
        token={importTargetToken}
        onClose={onCloseImportModal}
        onImported={onOrganizationsChanged}
        onMembersPulled={onOrganizationsChanged}
        onAuthFailure={onAuthFailure}
      />

      <InviteOrgMemberModal
        inviterToken={inviteFromToken}
        allTokens={tokens}
        onClose={onCloseInviteModal}
        onInvited={onOrganizationsChanged}
        onAuthFailure={onAuthFailure}
      />

      <OrgInvitationsModal
        token={invitationsTargetToken}
        onClose={onCloseInvitationsModal}
        onPendingCountUpdated={onPendingCountUpdated}
        onMembershipChanged={onOrganizationsChanged}
        onAuthFailure={onAuthFailure}
      />

      <TokenAccessCheckModal
        token={accessCheckTargetToken}
        organizations={organizations}
        repositories={repositories}
        initialCache={
          accessCheckTargetToken?.id ? accessCheckCaches[accessCheckTargetToken.id] : null
        }
        onCacheUpdated={onAccessCacheUpdated}
        onOrganizationsUpdated={onOrganizationsChanged}
        onClose={onCloseAccessCheckModal}
        onAuthFailure={onAuthFailure}
      />
    </>
  );
}
