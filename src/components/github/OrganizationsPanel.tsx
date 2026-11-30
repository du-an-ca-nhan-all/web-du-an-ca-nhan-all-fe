import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  CheckCircle2,
  CloudDownload,
  ExternalLink,
  GitFork,
  Loader2,
  RefreshCw,
  Search,
  Shield,
  Square,
  UserMinus,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GitHubTokenResponse,
  type OrganizationAccountRole,
  type OrganizationEntity,
  type RepositoryEntity,
} from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatShortDate } from '../../utils/format';
import { OrgAutoInviteModal } from './OrgAutoInviteModal';

interface OrganizationsPanelProps {
  organizations: OrganizationEntity[];
  repositories: RepositoryEntity[];
  tokens: GitHubTokenResponse[];
  error: string | null;
  onRefreshOrganizations: () => void;
  onJumpToOrgRepos: (org: string) => void;
  onAuthFailure: (message: string) => void;
}

interface SyncSummaryItem {
  org: string;
  status: 'success' | 'error';
  ownerAccountUsernames?: OrganizationAccountRole[];
  source?: string;
  message?: string;
  checkedTokensCount?: number;
}

interface SyncSummaryState {
  scopeLabel: string;
  total: number;
  completed: number;
  success: number;
  failed: number;
  stopped: boolean;
  currentOrg?: string;
  items: SyncSummaryItem[];
}

function isAdminMember(member: OrganizationAccountRole): boolean {
  return (member.role || '').trim().toLowerCase() === 'admin';
}

function sortOrgMembers(members?: OrganizationAccountRole[]): OrganizationAccountRole[] {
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

export function OrganizationsPanel({
  organizations,
  repositories,
  tokens,
  error,
  onRefreshOrganizations,
  onJumpToOrgRepos,
  onAuthFailure,
}: OrganizationsPanelProps) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [search, setSearch] = useState('');
  const [pullTokenId, setPullTokenId] = useState(''); // '' = backend auto-select active token
  const [pullingAll, setPullingAll] = useState(false);
  const [stoppingPull, setStoppingPull] = useState(false);
  const [pullingOrgSlug, setPullingOrgSlug] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [syncSummary, setSyncSummary] = useState<SyncSummaryState | null>(null);

  const stopPullRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopPullRef.current = true;
    };
  }, []);

  // Invite modal
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteInitialOrg, setInviteInitialOrg] = useState<string | null>(null);

  // Remove member state
  const [confirmRemoveKey, setConfirmRemoveKey] = useState<string | null>(null); // `${org}::${username}`
  const [removingKey, setRemovingKey] = useState<string | null>(null);

  // Custom remove / cancel pending invite form per org
  const [manualRemoveOrg, setManualRemoveOrg] = useState<string | null>(null);
  const [manualRemoveUsername, setManualRemoveUsername] = useState('');

  const activeTokens = useMemo(
    () => tokens.filter((t) => Boolean(t.id) && Boolean(t.isActive)),
    [tokens]
  );

  const activeTokenUsernames = useMemo(() => {
    const set = new Set<string>();
    for (const t of activeTokens) {
      if (t.accountUsername?.trim()) {
        set.add(t.accountUsername.trim().toLowerCase());
      }
    }
    return set;
  }, [activeTokens]);

  const repoCountByOrg = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of repositories) {
      const key = (r.org || '').trim().toLowerCase();
      if (!key) continue;
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [repositories]);

  const allOrgSlugs = useMemo(
    () =>
      organizations
        .map((o) => (o.org || '').trim())
        .filter((slug) => slug.length > 0),
    [organizations]
  );

  const unsyncedOrgSlugs = useMemo(
    () =>
      organizations
        .filter((o) => {
          const slug = (o.org || '').trim();
          if (!slug) return false;
          const members = sortOrgMembers(o.ownerAccountUsernames);
          return members.filter(isAdminMember).length === 0;
        })
        .map((o) => o.org!.trim()),
    [organizations]
  );

  const unsyncedCount = unsyncedOrgSlugs.length;

  const visibleOrgs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return organizations;
    return organizations.filter((item) => {
      const membersStr = (item.ownerAccountUsernames ?? [])
        .map((m) => `${m.accountUsername ?? ''} ${m.role ?? ''}`)
        .join(' ');
      const hay = `${item.org ?? ''} ${item.name ?? ''} ${item.description ?? ''} ${membersStr}`.toLowerCase();
      return hay.includes(q);
    });
  }, [organizations, search]);

  const handleStopBatchPull = () => {
    stopPullRef.current = true;
    setStoppingPull(true);
  };

  const handlePullBatchOrgs = async (targetSlugs: string[], scopeLabel: string) => {
    const slugs = Array.from(new Set(targetSlugs.map((s) => s.trim()).filter(Boolean)));
    if (slugs.length === 0) return;

    stopPullRef.current = false;
    setStoppingPull(false);
    setPullingAll(true);
    setActionError(null);
    setSyncSummary({
      scopeLabel,
      total: slugs.length,
      completed: 0,
      success: 0,
      failed: 0,
      stopped: false,
      currentOrg: slugs[0],
      items: [],
    });

    let okCount = 0;
    let errCount = 0;
    let totalAdmins = 0;
    let stoppedEarly = false;
    let authFailed = false;

    try {
      for (let i = 0; i < slugs.length; i++) {
        if (stopPullRef.current || !mountedRef.current) {
          stoppedEarly = true;
          break;
        }

        const orgSlug = slugs[i];
        setPullingOrgSlug(orgSlug);
        setSyncSummary((prev) => (prev ? { ...prev, currentOrg: orgSlug } : prev));

        try {
          const res = await executeApi(
            v1.pullOrgAccounts({
              org: encodeURIComponent(orgSlug),
              tokenId: pullTokenId || undefined,
            }),
            serverConfig.useProxy
          );
          if (!mountedRef.current) return;
          okCount += 1;
          const members = sortOrgMembers(res?.ownerAccountUsernames);
          totalAdmins += members.filter(isAdminMember).length;

          setSyncSummary((prev) =>
            prev
              ? {
                  ...prev,
                  completed: prev.completed + 1,
                  success: prev.success + 1,
                  items: [
                    ...prev.items,
                    {
                      org: res?.org || orgSlug,
                      status: 'success',
                      ownerAccountUsernames: res?.ownerAccountUsernames,
                      source: res?.source,
                      message: res?.message,
                      checkedTokensCount: res?.checkedTokensCount,
                    },
                  ],
                }
              : prev
          );
        } catch (err) {
          if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
            authFailed = true;
            onAuthFailure(err.message);
            return;
          }
          if (!mountedRef.current) return;
          errCount += 1;
          const msg =
            err instanceof ApiClientError
              ? err.message
              : `Không thể pull danh sách thành viên của "${orgSlug}".`;
          setSyncSummary((prev) =>
            prev
              ? {
                  ...prev,
                  completed: prev.completed + 1,
                  failed: prev.failed + 1,
                  items: [
                    ...prev.items,
                    {
                      org: orgSlug,
                      status: 'error',
                      message: msg,
                    },
                  ],
                }
              : prev
          );
        }
      }
    } finally {
      if (mountedRef.current) {
        setPullingAll(false);
        setStoppingPull(false);
        setPullingOrgSlug(null);
        setSyncSummary((prev) =>
          prev
            ? {
                ...prev,
                stopped: stoppedEarly,
                currentOrg: undefined,
              }
            : prev
        );
      }
    }

    if (authFailed || !mountedRef.current) return;

    if (okCount > 0) {
      onRefreshOrganizations();
    }

    if (stoppedEarly) {
      notify({
        tone: 'info',
        title: `Đã dừng pull thành viên (${okCount}/${slugs.length} thành công)`,
        description:
          errCount > 0
            ? `Đồng bộ được ${totalAdmins} admin · ${errCount} organization lỗi.`
            : `Đã đồng bộ được ${totalAdmins} tài khoản admin trước khi dừng.`,
      });
    } else if (errCount === 0) {
      notify({
        tone: 'success',
        title: `Đã pull thành viên cho ${okCount} Organization`,
        description: `Tổng cộng đồng bộ được ${totalAdmins} tài khoản admin.`,
      });
    } else if (okCount > 0) {
      notify({
        tone: 'info',
        title: `Hoàn tất pull: ${okCount} thành công, ${errCount} lỗi`,
        description: `Tổng cộng đồng bộ được ${totalAdmins} tài khoản admin. Xem chi tiết bên trên.`,
      });
    } else {
      const msg = `Không thể pull danh sách thành viên cho ${errCount} organization.`;
      setActionError(msg);
      notify({ tone: 'error', title: 'Pull thành viên thất bại', description: msg });
    }
  };

  const handlePullSingleOrg = async (orgSlug: string) => {
    if (!orgSlug) return;
    setPullingOrgSlug(orgSlug);
    setActionError(null);
    try {
      const res = await executeApi(
        v1.pullOrgAccounts({
          org: encodeURIComponent(orgSlug),
          tokenId: pullTokenId || undefined,
        }),
        serverConfig.useProxy
      );
      if (!mountedRef.current) return;
      setSyncSummary({
        scopeLabel: `Organization ${orgSlug}`,
        total: 1,
        completed: 1,
        success: 1,
        failed: 0,
        stopped: false,
        items: [
          {
            org: res?.org || orgSlug,
            status: 'success',
            ownerAccountUsernames: res?.ownerAccountUsernames,
            source: res?.source,
            message: res?.message,
            checkedTokensCount: res?.checkedTokensCount,
          },
        ],
      });
      const members = sortOrgMembers(res?.ownerAccountUsernames);
      const adminCount = members.filter(isAdminMember).length;
      notify({
        tone: 'success',
        title: `Đã pull thành viên (${orgSlug})`,
        description:
          res?.message || `Tìm thấy ${members.length} thành viên (${adminCount} admin).`,
      });
      onRefreshOrganizations();
    } catch (err) {
      if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
        onAuthFailure(err.message);
        return;
      }
      if (!mountedRef.current) return;
      const msg =
        err instanceof ApiClientError
          ? err.message
          : `Không thể pull danh sách thành viên của "${orgSlug}".`;
      setActionError(msg);
      notify({ tone: 'error', title: `Pull thành viên lỗi (${orgSlug})`, description: msg });
    } finally {
      if (mountedRef.current) {
        setPullingOrgSlug(null);
      }
    }
  };

  const handleRemoveMember = async (orgSlug: string, rawUsername: string) => {
    const username = rawUsername.trim().replace(/^@/, '');
    if (!orgSlug || !username) return;
    const key = `${orgSlug}::${username.toLowerCase()}`;
    setRemovingKey(key);
    setActionError(null);
    try {
      const res = await executeApi(
        v1.removeMember({
          org: encodeURIComponent(orgSlug),
          username: encodeURIComponent(username),
        }),
        serverConfig.useProxy
      );
      setConfirmRemoveKey(null);
      if (manualRemoveOrg === orgSlug) {
        setManualRemoveOrg(null);
        setManualRemoveUsername('');
      }
      notify({
        tone: 'info',
        title: `Đã xoá @${res.username || username} khỏi ${res.org || orgSlug}`,
        description:
          res.message ||
          (res.performedByUsername ? `Thực hiện bởi: @${res.performedByUsername}` : undefined),
      });
      onRefreshOrganizations();
    } catch (err) {
      if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
        onAuthFailure(err.message);
        return;
      }
      const msg =
        err instanceof ApiClientError
          ? err.message
          : `Không thể xoá @${username} khỏi organization "${orgSlug}".`;
      setActionError(msg);
      notify({ tone: 'error', title: 'Xoá thành viên thất bại', description: msg });
    } finally {
      setRemovingKey(null);
    }
  };

  const handleManualRemoveSubmit = (event: FormEvent, orgSlug: string) => {
    event.preventDefault();
    void handleRemoveMember(orgSlug, manualRemoveUsername);
  };

  return (
    <div className="space-y-4">
      {/* Callout when some organizations have no synced admins */}
      {unsyncedCount > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/75 dark:bg-amber-950/25 px-4 py-3">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 shrink-0">
              <AlertTriangle className="h-3.5 w-3.5" />
            </div>
            <p className="text-xs text-amber-950 dark:text-amber-200">
              Có <strong className="font-mono font-semibold tabular-nums">{unsyncedCount}</strong>{' '}
              organization chưa đồng bộ account admin (<code className="font-mono">owner_account_usernames</code>). Cần pull danh sách thành viên để bật tính năng mời, xoá và auto-join tự động.
            </p>
          </div>
          <button
            type="button"
            disabled={pullingAll || Boolean(pullingOrgSlug)}
            onClick={() =>
              void handlePullBatchOrgs(
                unsyncedOrgSlugs,
                `${unsyncedCount} Organization chưa đồng bộ`
              )
            }
            className="cursor-pointer inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 dark:bg-amber-600 dark:hover:bg-amber-500 px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {pullingAll ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <CloudDownload className="h-3.5 w-3.5" />
            )}
            {pullingAll ? 'Đang pull...' : `Pull ${unsyncedCount} org chưa đồng bộ`}
          </button>
        </div>
      )}

      {/* Sync Result Summary (live progress + dismissible) */}
      {syncSummary && (
        <section className="overflow-hidden rounded-xl border border-blue-200 dark:border-blue-900/60 bg-white dark:bg-[#0F172A]">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-blue-50/50 dark:bg-blue-950/25 px-5 py-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Kết quả pull thành viên GitHub · {syncSummary.scopeLabel}
                </h3>
                {syncSummary.stopped && !pullingAll && (
                  <span className="rounded bg-amber-100 dark:bg-amber-900/50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:text-amber-300">
                    Đã dừng sớm
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                {pullingAll && syncSummary.currentOrg ? (
                  <>
                    Đang pull <span className="font-mono font-medium text-slate-700 dark:text-slate-200">{syncSummary.currentOrg}</span> · {syncSummary.completed}/{syncSummary.total}
                  </>
                ) : (
                  <>
                    Hoàn tất {syncSummary.completed}/{syncSummary.total} organization ·{' '}
                    <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                      {syncSummary.success} thành công
                    </span>
                    {syncSummary.failed > 0 && (
                      <>
                        {' · '}
                        <span className="text-red-600 dark:text-red-400 font-medium">
                          {syncSummary.failed} lỗi
                        </span>
                      </>
                    )}
                  </>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {pullingAll ? (
                <button
                  type="button"
                  disabled={stoppingPull}
                  onClick={handleStopBatchPull}
                  className="cursor-pointer inline-flex items-center gap-1 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-2.5 py-1 text-[11px] font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 disabled:opacity-50 transition-colors"
                >
                  <Square className="h-3 w-3 fill-current" />
                  {stoppingPull ? 'Đang dừng...' : 'Dừng'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSyncSummary(null)}
                  aria-label="Đóng kết quả pull"
                  className="cursor-pointer rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {pullingAll && syncSummary.total > 0 && (
            <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-200"
                style={{
                  width: `${Math.min(100, Math.round((syncSummary.completed / syncSummary.total) * 100))}%`,
                }}
              />
            </div>
          )}

          {syncSummary.items.length > 0 && (
            <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {syncSummary.items.map((item, idx) => {
                if (item.status === 'error') {
                  return (
                    <div
                      key={`${item.org}-${idx}`}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-2.5 bg-red-50/35 dark:bg-red-950/15"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <XCircle className="h-3.5 w-3.5 text-red-500 shrink-0" />
                          <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {item.org || '—'}
                          </span>
                          <span className="rounded bg-red-100 dark:bg-red-950/60 px-1.5 py-0.5 font-mono text-[10px] font-medium text-red-700 dark:text-red-300">
                            Lỗi
                          </span>
                        </div>
                        {item.message && (
                          <p className="mt-0.5 text-[11px] text-red-700 dark:text-red-300">
                            {item.message}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                }

                const members = sortOrgMembers(item.ownerAccountUsernames);
                const admins = members.filter(isAdminMember);
                return (
                  <div
                    key={`${item.org}-${idx}`}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-5 py-2.5"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {item.org || '—'}
                        </span>
                        <span className="rounded bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 font-mono text-[10px] font-medium text-indigo-700 dark:text-indigo-300">
                          {admins.length} admin / {members.length} thành viên
                        </span>
                        {item.source && (
                          <span className="font-mono text-[10px] text-slate-400 dark:text-slate-500">
                            {item.source}
                          </span>
                        )}
                      </div>
                      {item.message && (
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {item.message}
                        </p>
                      )}
                    </div>
                    {item.checkedTokensCount !== undefined && (
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                        {item.checkedTokensCount} token kiểm tra
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Main Organizations Card */}
      <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A]">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1 min-w-0">
              <div className="relative flex-1 max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm tên org, mô tả hoặc @username thành viên..."
                  aria-label="Tìm kiếm organization"
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#090D16] pl-8.5 pr-7 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:bg-white dark:focus:bg-[#090D16] focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 transition-colors"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Xóa từ khóa tìm kiếm"
                    className="cursor-pointer absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {activeTokens.length > 0 && (
                <select
                  value={pullTokenId}
                  onChange={(e) => setPullTokenId(e.target.value)}
                  disabled={pullingAll || Boolean(pullingOrgSlug)}
                  aria-label="Chọn token dùng khi pull thành viên Organization"
                  title="Token dùng khi nhấn Pull thành viên cho từng Org hoặc Pull tất cả"
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-2.5 py-2 font-mono text-xs text-slate-700 dark:text-slate-300 focus:border-blue-600 focus:outline-none disabled:opacity-50 sm:max-w-[230px]"
                >
                  <option value="">Token pull: Tự động chọn</option>
                  {activeTokens.map((t) => (
                    <option key={t.id} value={t.id || ''}>
                      {t.accountUsername ? `@${t.accountUsername}` : t.tokenPreview || t.id}
                      {t.isSuperToken ? ' (Super)' : ''}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {pullingAll ? (
                <button
                  type="button"
                  disabled={stoppingPull}
                  onClick={handleStopBatchPull}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/85 dark:bg-red-950/40 px-3 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/70 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  {stoppingPull
                    ? 'Đang dừng...'
                    : `Dừng (${syncSummary?.completed ?? 0}/${syncSummary?.total ?? allOrgSlugs.length})`}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={Boolean(pullingOrgSlug) || allOrgSlugs.length === 0}
                  onClick={() =>
                    void handlePullBatchOrgs(
                      allOrgSlugs,
                      `Toàn bộ ${allOrgSlugs.length} Organization`
                    )
                  }
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/75 dark:bg-indigo-950/35 px-3 py-2 text-xs font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 disabled:opacity-50 transition-colors whitespace-nowrap"
                >
                  <CloudDownload className="h-3.5 w-3.5" />
                  Pull tất cả thành viên
                </button>
              )}

              <button
                type="button"
                disabled={organizations.length === 0}
                onClick={() => {
                  setInviteInitialOrg(null);
                  setInviteModalOpen(true);
                }}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-3.5 py-2 text-xs font-medium text-white shadow-xs disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Mời thành viên
              </button>

              <button
                type="button"
                onClick={onRefreshOrganizations}
                title="Tải lại danh sách Organization"
                aria-label="Tải lại danh sách Organization"
                className="cursor-pointer inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {(error || actionError) && (
          <div
            role="alert"
            className="mx-5 my-4 flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{actionError || error}</span>
          </div>
        )}

        {/* List */}
        {visibleOrgs.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400">
              <Building2 className="h-5 w-5" />
            </div>
            <p className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
              {organizations.length === 0
                ? 'Chưa có Organization nào được liên kết'
                : 'Không có Organization nào khớp từ khóa'}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {organizations.length === 0
                ? 'Vào tab Tokens và nhấn "Import Org" để đồng bộ các GitHub Organization vào hệ thống.'
                : 'Thử xóa từ khóa tìm kiếm.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {visibleOrgs.map((orgItem) => {
              const slug = (orgItem.org || '').trim();
              const members = sortOrgMembers(orgItem.ownerAccountUsernames);
              const admins = members.filter(isAdminMember);
              const regularMembers = members.filter((m) => !isAdminMember(m));
              const repoCount = repoCountByOrg.get(slug.toLowerCase()) ?? 0;
              const isPullingThis = pullingOrgSlug === slug;
              const isManualRemoveOpen = manualRemoveOrg === slug;
              const isManualRemoving =
                isManualRemoveOpen &&
                removingKey ===
                  `${slug}::${manualRemoveUsername.trim().replace(/^@/, '').toLowerCase()}`;

              return (
                <div
                  key={slug}
                  className="p-5 hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors space-y-3.5"
                >
                  {/* Top row: Org info + Actions */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={`https://github.com/${encodeURIComponent(slug)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                        >
                          <Building2 className="h-4 w-4 text-slate-400 shrink-0" />
                          <span>{slug}</span>
                          <ExternalLink className="h-3 w-3 text-slate-400" />
                        </a>

                        {orgItem.name && orgItem.name !== slug && (
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            ({orgItem.name})
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => onJumpToOrgRepos(slug)}
                          className="cursor-pointer inline-flex items-center gap-1 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#090D16] px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-300 hover:border-blue-300 hover:text-blue-600 dark:hover:border-blue-800 dark:hover:text-blue-400 transition-colors"
                          title="Xem danh sách repository của Organization này"
                        >
                          <GitFork className="h-3 w-3" />
                          <span>{repoCount} repo</span>
                        </button>

                        {admins.length > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                            <Shield className="h-3 w-3" />
                            {admins.length} admin
                            {regularMembers.length > 0 ? ` · ${regularMembers.length} member` : ''}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/35 px-2 py-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-300">
                            Chưa pull admin
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {orgItem.description && <span>{orgItem.description}</span>}
                        {orgItem.createdAt && (
                          <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500">
                            Liên kết: {formatShortDate(orgItem.createdAt)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Org Actions */}
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        disabled={pullingAll || Boolean(pullingOrgSlug)}
                        onClick={() => void handlePullSingleOrg(slug)}
                        className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap"
                      >
                        {isPullingThis ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                        ) : (
                          <CloudDownload className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                        )}
                        Pull thành viên
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setInviteInitialOrg(slug);
                          setInviteModalOpen(true);
                        }}
                        className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                      >
                        <UserPlus className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        Mời
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (isManualRemoveOpen) {
                            setManualRemoveOrg(null);
                            setManualRemoveUsername('');
                          } else {
                            setManualRemoveOrg(slug);
                            setManualRemoveUsername('');
                          }
                        }}
                        className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                          isManualRemoveOpen
                            ? 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] text-slate-700 dark:text-slate-300 hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:hover:border-red-900/60 dark:hover:bg-red-950/35 dark:hover:text-red-400'
                        }`}
                        title="Xoá thành viên hoặc hủy lời mời đang chờ theo GitHub username"
                      >
                        <UserMinus className="h-3.5 w-3.5" />
                        Xoá / Hủy mời
                      </button>
                    </div>
                  </div>

                  {/* Manual Remove / Cancel Pending Invitation Form */}
                  {isManualRemoveOpen && (
                    <form
                      onSubmit={(e) => handleManualRemoveSubmit(e, slug)}
                      className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/50 dark:bg-red-950/20 p-3"
                    >
                      <input
                        type="text"
                        required
                        value={manualRemoveUsername}
                        onChange={(e) => setManualRemoveUsername(e.target.value)}
                        placeholder="Nhập GitHub username cần xoá hoặc hủy lời mời đang chờ..."
                        disabled={isManualRemoving}
                        className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-red-500 focus:outline-none disabled:opacity-60"
                      />
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="submit"
                          disabled={isManualRemoving || !manualRemoveUsername.trim()}
                          className="cursor-pointer inline-flex items-center gap-1 rounded-lg bg-red-600 hover:bg-red-700 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50 transition-colors"
                        >
                          {isManualRemoving ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <UserMinus className="h-3.5 w-3.5" />
                          )}
                          Xác nhận xoá
                        </button>
                        <button
                          type="button"
                          disabled={isManualRemoving}
                          onClick={() => {
                            setManualRemoveOrg(null);
                            setManualRemoveUsername('');
                          }}
                          className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#090D16] px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          Hủy
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Synced Members List (ownerAccountUsernames) */}
                  <div className="rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-[#090D16]/70 p-3">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                        <Users className="h-3.5 w-3.5" />
                        Danh sách thành viên đã đồng bộ ({members.length})
                      </span>
                      {members.length > 0 && (
                        <span className="text-[10px] text-slate-400 dark:text-slate-500">
                          Chấm xanh = có token active trong hệ thống
                        </span>
                      )}
                    </div>

                    {members.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Chưa có dữ liệu thành viên. Nhấn <strong>Pull thành viên</strong> để tải từ GitHub.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {members.map((member) => {
                          const username = member.accountUsername!.trim();
                          const isAdmin = isAdminMember(member);
                          const hasActiveToken = activeTokenUsernames.has(username.toLowerCase());
                          const memberKey = `${slug}::${username.toLowerCase()}`;
                          const isConfirming = confirmRemoveKey === memberKey;
                          const isRemoving = removingKey === memberKey;

                          return (
                            <div
                              key={memberKey}
                              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                                isAdmin
                                  ? 'border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/35 text-indigo-950 dark:text-indigo-200'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F172A] text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                                  hasActiveToken
                                    ? 'bg-emerald-500'
                                    : 'bg-slate-300 dark:bg-slate-600'
                                }`}
                                title={
                                  hasActiveToken
                                    ? 'Có token active tương ứng trong hệ thống'
                                    : 'Không tìm thấy token active tương ứng'
                                }
                              />
                              <a
                                href={`https://github.com/${encodeURIComponent(username)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-mono font-medium hover:underline"
                              >
                                @{username}
                              </a>
                              <span
                                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                                  isAdmin
                                    ? 'bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                                }`}
                              >
                                {member.role || (isAdmin ? 'admin' : 'member')}
                              </span>

                              {isConfirming ? (
                                <span className="inline-flex items-center gap-1 ml-1 pl-1.5 border-l border-slate-200 dark:border-slate-700">
                                  <button
                                    type="button"
                                    disabled={isRemoving}
                                    onClick={() => void handleRemoveMember(slug, username)}
                                    className="cursor-pointer inline-flex items-center gap-0.5 rounded bg-red-600 hover:bg-red-700 px-1.5 py-0.5 text-[10px] font-medium text-white disabled:opacity-50"
                                  >
                                    {isRemoving ? (
                                      <Loader2 className="h-2.5 w-2.5 animate-spin" />
                                    ) : (
                                      <CheckCircle2 className="h-2.5 w-2.5" />
                                    )}
                                    Xoá
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isRemoving}
                                    onClick={() => setConfirmRemoveKey(null)}
                                    className="cursor-pointer rounded px-1 py-0.5 text-[10px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                                  >
                                    Hủy
                                  </button>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  disabled={Boolean(removingKey)}
                                  onClick={() => setConfirmRemoveKey(memberKey)}
                                  title={`Xoá @${username} khỏi ${slug}`}
                                  aria-label={`Xoá @${username} khỏi ${slug}`}
                                  className="cursor-pointer ml-0.5 rounded p-0.5 text-slate-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-950/60 dark:hover:text-red-400 disabled:opacity-40 transition-colors"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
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
        onClose={() => setInviteModalOpen(false)}
        onInvited={() => onRefreshOrganizations()}
        onAuthFailure={onAuthFailure}
      />
    </div>
  );
}
