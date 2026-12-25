import type { GitHubOrganizationResponse, OrganizationAccountRole } from '../../../api';
import { buildGitHubOrgUrl, isAuthApiError } from '../../../utils/github';
import {
  normalizeExistenceStatus,
  type ExistenceFilter,
} from '../existence/existenceStatus';
import type { SyncSummaryItem, SyncSummaryState } from './types';

export { buildGitHubOrgUrl, isAuthApiError };

export interface PullOrgAccountsPayload {
  org?: string;
  ownerAccountUsernames?: OrganizationAccountRole[];
  source?: string;
  message?: string;
  checkedTokensCount?: number;
}

export function isAdminMember(member: OrganizationAccountRole): boolean {
  return (member.role || '').trim().toLowerCase() === 'admin';
}

export function sortOrgMembers(
  members?: OrganizationAccountRole[]
): OrganizationAccountRole[] {
  if (!Array.isArray(members)) return [];
  return [...members]
    .filter((m) => Boolean(m.accountUsername?.trim()))
    .sort((a, b) => {
      const aAdmin = isAdminMember(a) ? 0 : 1;
      const bAdmin = isAdminMember(b) ? 0 : 1;
      if (aAdmin !== bAdmin) return aAdmin - bAdmin;
      return (a.accountUsername || '').localeCompare(b.accountUsername || '');
    });
}

export function normalizeGitHubUsername(rawUsername: string): string {
  return rawUsername.trim().replace(/^@/, '');
}

export function buildMemberKey(orgSlug: string, rawUsername: string): string {
  return `${orgSlug}::${normalizeGitHubUsername(rawUsername).toLowerCase()}`;
}

export function buildGitHubEncodedUrl(slugOrUsername: string): string {
  return buildGitHubOrgUrl(encodeURIComponent(slugOrUsername.trim()));
}

export function filterOrganizations(
  organizations: GitHubOrganizationResponse[],
  search: string,
  existenceFilter: ExistenceFilter = 'all'
): GitHubOrganizationResponse[] {
  const q = search.trim().toLowerCase();
  return organizations.filter((item) => {
    if (
      existenceFilter !== 'all' &&
      normalizeExistenceStatus(item.existenceStatus) !== existenceFilter
    ) {
      return false;
    }
    if (!q) return true;
    const membersStr = (item.ownerAccountUsernames ?? [])
      .map((m) => `${m.accountUsername ?? ''} ${m.role ?? ''}`)
      .join(' ');
    const hay =
      `${item.org ?? ''} ${item.name ?? ''} ${item.description ?? ''} ${item.existenceMessage ?? ''} ${membersStr}`.toLowerCase();
    return hay.includes(q);
  });
}

export function toSyncSuccessItem(
  orgSlug: string,
  res?: PullOrgAccountsPayload | null
): SyncSummaryItem {
  return {
    org: res?.org || orgSlug,
    status: 'success',
    ownerAccountUsernames: res?.ownerAccountUsernames,
    source: res?.source,
    message: res?.message,
    checkedTokensCount: res?.checkedTokensCount,
  };
}

export function createInitialSyncSummary(
  scopeLabel: string,
  slugs: string[]
): SyncSummaryState {
  return {
    scopeLabel,
    total: slugs.length,
    completed: 0,
    success: 0,
    failed: 0,
    stopped: false,
    currentOrg: slugs[0],
    items: [],
  };
}

export function appendSyncSummaryItem(
  prev: SyncSummaryState | null,
  item: SyncSummaryItem
): SyncSummaryState | null {
  if (!prev) return prev;
  return {
    ...prev,
    completed: prev.completed + 1,
    success: item.status === 'success' ? prev.success + 1 : prev.success,
    failed: item.status === 'error' ? prev.failed + 1 : prev.failed,
    items: [...prev.items, item],
  };
}

export interface BatchPullToastContent {
  tone: 'info' | 'success' | 'error';
  title: string;
  description: string;
  actionError?: string;
}

export function buildBatchPullOutcome(params: {
  okCount: number;
  errCount: number;
  totalAdmins: number;
  totalSlugs: number;
  stoppedEarly: boolean;
}): BatchPullToastContent {
  const { okCount, errCount, totalAdmins, totalSlugs, stoppedEarly } = params;
  if (stoppedEarly) {
    return {
      tone: 'info',
      title: `Đã dừng pull thành viên (${okCount}/${totalSlugs} thành công)`,
      description:
        errCount > 0
          ? `Đồng bộ được ${totalAdmins} admin · ${errCount} organization lỗi.`
          : `Đã đồng bộ được ${totalAdmins} tài khoản admin trước khi dừng.`,
    };
  }
  if (errCount === 0) {
    return {
      tone: 'success',
      title: `Đã pull thành viên cho ${okCount} Organization`,
      description: `Tổng cộng đồng bộ được ${totalAdmins} tài khoản admin.`,
    };
  }
  if (okCount > 0) {
    return {
      tone: 'info',
      title: `Hoàn tất pull: ${okCount} thành công, ${errCount} lỗi`,
      description: `Tổng cộng đồng bộ được ${totalAdmins} tài khoản admin. Xem chi tiết bên trên.`,
    };
  }
  const msg = `Không thể pull danh sách thành viên cho ${errCount} organization.`;
  return {
    tone: 'error',
    title: 'Pull thành viên thất bại',
    description: msg,
    actionError: msg,
  };
}
