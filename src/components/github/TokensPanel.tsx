import { useCallback, useMemo, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import type {
  GitHubTokenOrgAccessCheckResponse,
  GitHubTokenResponse,
  OrganizationEntity,
  RepositoryEntity,
} from '../../api';
import { AddTokenModal } from './AddTokenModal';
import { ImportOrgsModal } from './ImportOrgsModal';
import { InviteOrgMemberModal } from './InviteOrgMemberModal';
import { OrgInvitationsModal } from './OrgInvitationsModal';
import {
  TokenAccessCheckModal,
  type TokenAccessCheckCache,
} from './TokenAccessCheckModal';
import { TokenCard } from './tokens/TokenCard';
import { TokensEmptyState } from './tokens/TokensEmptyState';
import { TokensToolbar } from './tokens/TokensToolbar';
import { useTokensActions } from './tokens/useTokensActions';

interface TokensPanelProps {
  tokens: GitHubTokenResponse[];
  organizations: OrganizationEntity[];
  repositories: RepositoryEntity[];
  loading: boolean;
  error: string | null;
  superTokenOnly: boolean;
  onSuperTokenOnlyChange: (value: boolean) => void;
  onRefresh: () => void;
  onOrganizationsImported: () => void;
  onAuthFailure: (message: string) => void;
}

export function TokensPanel({
  tokens,
  organizations,
  repositories,
  loading,
  error,
  superTokenOnly,
  onSuperTokenOnlyChange,
  onRefresh,
  onOrganizationsImported,
  onAuthFailure,
}: TokensPanelProps) {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [importTargetToken, setImportTargetToken] = useState<GitHubTokenResponse | null>(null);
  const [inviteFromToken, setInviteFromToken] = useState<GitHubTokenResponse | null>(null);
  const [invitationsTargetToken, setInvitationsTargetToken] =
    useState<GitHubTokenResponse | null>(null);
  const [pendingInvitationCounts, setPendingInvitationCounts] = useState<Record<string, number>>(
    {}
  );
  const [accessCheckTargetToken, setAccessCheckTargetToken] =
    useState<GitHubTokenResponse | null>(null);
  const [accessCheckCaches, setAccessCheckCaches] = useState<
    Record<string, TokenAccessCheckCache>
  >({});

  const handlePendingCountUpdated = useCallback((tokenId: string, pendingCount: number) => {
    setPendingInvitationCounts((prev) =>
      prev[tokenId] === pendingCount ? prev : { ...prev, [tokenId]: pendingCount }
    );
  }, []);

  const handleAccessCacheUpdated = useCallback(
    (tokenId: string, cache: TokenAccessCheckCache) => {
      setAccessCheckCaches((prev) => ({ ...prev, [tokenId]: cache }));
    },
    []
  );

  const handleTokenOrgsChecked = useCallback(
    (tokenId: string, orgs: Record<string, GitHubTokenOrgAccessCheckResponse>) => {
      setAccessCheckCaches((prev) => ({
        ...prev,
        [tokenId]: {
          orgs,
          repos: prev[tokenId]?.repos ?? {},
        },
      }));
    },
    []
  );

  const superTokens = useMemo(
    () => tokens.filter((t) => Boolean(t.isSuperToken) && Boolean(t.id)),
    [tokens]
  );

  const visibleTokens = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tokens;
    return tokens.filter((item) => {
      const hay = `${item.id ?? ''} ${item.accountUsername ?? ''} ${item.accountName ?? ''} ${item.accountEmail ?? ''} ${item.tokenPreview ?? ''} ${item.description ?? ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [tokens, search]);

  const {
    updatingId,
    syncingId,
    confirmDeleteId,
    setConfirmDeleteId,
    deletingId,
    actionError,
    copiedId,
    checkingAllSuperTokens,
    handleCopyId,
    handleCheckAllSuperTokens,
    handleToggleFlags,
    handleSyncAccount,
    handleDelete,
  } = useTokensActions({
    superTokens,
    organizations,
    onRefresh,
    onAuthFailure,
    onTokenOrgsChecked: handleTokenOrgsChecked,
  });

  return (
    <>
      <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
        <TokensToolbar
          search={search}
          onSearchChange={setSearch}
          superTokenOnly={superTokenOnly}
          onSuperTokenOnlyChange={onSuperTokenOnlyChange}
          superTokenCount={superTokens.length}
          checkingAllSuperTokens={checkingAllSuperTokens}
          loading={loading}
          onCheckAllSuperTokens={() => void handleCheckAllSuperTokens()}
          onRefresh={onRefresh}
          onOpenAddModal={() => setAddModalOpen(true)}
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

        {loading && tokens.length === 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="p-5 space-y-2.5">
                <div className="h-4 w-48 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
                <div className="h-3 w-72 rounded bg-slate-200/80 dark:bg-slate-800 animate-pulse" />
              </div>
            ))}
          </div>
        ) : visibleTokens.length === 0 ? (
          <TokensEmptyState
            hasTokens={tokens.length > 0}
            superTokenOnly={superTokenOnly}
            onOpenAddModal={() => setAddModalOpen(true)}
          />
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {visibleTokens.map((item) => {
              const id = item.id || '';
              return (
                <TokenCard
                  key={id || item.tokenPreview}
                  item={item}
                  isUpdating={updatingId === id}
                  isSyncing={syncingId === id}
                  isDeleting={deletingId === id}
                  isConfirming={confirmDeleteId === id}
                  copiedId={copiedId}
                  cachedAccess={id ? accessCheckCaches[id] : undefined}
                  pendingInvitationCount={id ? pendingInvitationCounts[id] : undefined}
                  onCopyId={(tokenId) => void handleCopyId(tokenId)}
                  onToggleFlags={(next) => void handleToggleFlags(item, next)}
                  onImportOrgs={() => setImportTargetToken(item)}
                  onInviteMember={() => setInviteFromToken(item)}
                  onOpenInvitations={() => setInvitationsTargetToken(item)}
                  onCheckAccess={() => setAccessCheckTargetToken(item)}
                  onSyncAccount={() => void handleSyncAccount(item)}
                  onRequestDelete={() => setConfirmDeleteId(id)}
                  onConfirmDelete={() => void handleDelete(item)}
                  onCancelDelete={() => setConfirmDeleteId(null)}
                />
              );
            })}
          </div>
        )}
      </section>

      <AddTokenModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onCreated={onRefresh}
        onAuthFailure={onAuthFailure}
      />

      <ImportOrgsModal
        token={importTargetToken}
        onClose={() => setImportTargetToken(null)}
        onImported={() => onOrganizationsImported()}
        onAuthFailure={onAuthFailure}
      />

      <InviteOrgMemberModal
        inviterToken={inviteFromToken}
        allTokens={tokens}
        onClose={() => setInviteFromToken(null)}
        onAuthFailure={onAuthFailure}
      />

      <OrgInvitationsModal
        token={invitationsTargetToken}
        onClose={() => setInvitationsTargetToken(null)}
        onPendingCountUpdated={handlePendingCountUpdated}
        onAuthFailure={onAuthFailure}
      />

      <TokenAccessCheckModal
        token={accessCheckTargetToken}
        organizations={organizations}
        repositories={repositories}
        initialCache={
          accessCheckTargetToken?.id ? accessCheckCaches[accessCheckTargetToken.id] : null
        }
        onCacheUpdated={handleAccessCacheUpdated}
        onClose={() => setAccessCheckTargetToken(null)}
        onAuthFailure={onAuthFailure}
      />
    </>
  );
}
