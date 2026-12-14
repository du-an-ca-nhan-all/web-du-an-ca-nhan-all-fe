import type {
  GitHubTokenAccountStatusResponse,
  GitHubTokenResponse,
} from '../../../api';
import {
  ACCOUNT_STATUS_ORDER,
  getAccountStatusMeta,
  isProblemAccountStatus,
  matchesAccountStatusFilter,
  normalizeAccountStatus,
  type AccountStatusFilter,
  type AccountStatusValue,
} from './tokenAccountStatus';

export function computeTokenStatusStats(
  tokens: GitHubTokenResponse[],
  statusCheckResults: Record<string, GitHubTokenAccountStatusResponse>
) {
  const counts = Object.fromEntries(
    ACCOUNT_STATUS_ORDER.map((statusKey) => [statusKey, 0])
  ) as Record<AccountStatusValue, number>;
  let problemCount = 0;

  for (const item of tokens) {
    const effectiveStatus = item.id
      ? statusCheckResults[item.id]?.accountStatus ?? item.accountStatus
      : item.accountStatus;
    const normalized = normalizeAccountStatus(effectiveStatus);
    counts[normalized] = (counts[normalized] ?? 0) + 1;
    if (isProblemAccountStatus(normalized)) problemCount += 1;
  }

  return { statusCounts: counts, problemCount };
}

export function filterVisibleTokens(
  tokens: GitHubTokenResponse[],
  search: string,
  statusFilter: AccountStatusFilter,
  statusCheckResults: Record<string, GitHubTokenAccountStatusResponse>
): GitHubTokenResponse[] {
  const q = search.trim().toLowerCase();
  return tokens.filter((item) => {
    const effectiveStatus = item.id
      ? statusCheckResults[item.id]?.accountStatus ?? item.accountStatus
      : item.accountStatus;
    if (!matchesAccountStatusFilter(effectiveStatus, statusFilter)) {
      return false;
    }
    if (!q) return true;
    const statusMeta = getAccountStatusMeta(effectiveStatus);
    const hay = `${item.id ?? ''} ${item.accountUsername ?? ''} ${item.accountName ?? ''} ${item.accountEmail ?? ''} ${item.tokenPreview ?? ''} ${item.description ?? ''} ${statusMeta.value} ${statusMeta.label}`.toLowerCase();
    return hay.includes(q);
  });
}
