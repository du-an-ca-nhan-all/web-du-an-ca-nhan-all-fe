import type { GitHubOrgInvitationResponse } from '../../../api';

export type InvitationStateFilter = 'pending' | 'active' | 'all';

export function isPendingInvitation(item: GitHubOrgInvitationResponse): boolean {
  return (item.state || '').toLowerCase() === 'pending';
}

export function countPendingInvitations(list: GitHubOrgInvitationResponse[]): number {
  return list.filter(isPendingInvitation).length;
}

export function filterInvitationsBySearch(
  invitations: GitHubOrgInvitationResponse[],
  search: string
): GitHubOrgInvitationResponse[] {
  const q = search.trim().toLowerCase();
  if (!q) return invitations;
  return invitations.filter((item) => {
    const hay =
      `${item.org ?? ''} ${item.description ?? ''} ${item.role ?? ''} ${item.state ?? ''}`.toLowerCase();
    return hay.includes(q);
  });
}
