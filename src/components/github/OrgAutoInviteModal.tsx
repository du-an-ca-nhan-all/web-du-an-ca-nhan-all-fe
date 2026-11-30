import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Building2,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Loader2,
  Shield,
  Square,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GitHubInviteOrgMemberRequest,
  type GitHubOrgInviteMemberResponse,
  type GitHubTokenResponse,
  type OrganizationEntity,
} from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface OrgAutoInviteModalProps {
  open: boolean;
  initialOrg: string | null;
  organizations: OrganizationEntity[];
  tokens: GitHubTokenResponse[];
  onClose: () => void;
  onInvited?: () => void;
  onAuthFailure: (message: string) => void;
}

type TargetMode = 'token' | 'username';
type OrgMode = 'single' | 'multiple';

interface BatchInviteLogItem {
  org: string;
  status: 'success' | 'error';
  state?: string;
  role?: string;
  invitationUrl?: string;
  message?: string;
}

function getOrgAdminUsernames(org: OrganizationEntity): string[] {
  const list = org.ownerAccountUsernames ?? [];
  return list
    .filter((m) => Boolean(m.accountUsername) && (m.admin || (m.role || '').toLowerCase() === 'admin'))
    .map((m) => m.accountUsername!.trim());
}

export function OrgAutoInviteModal({
  open,
  initialOrg,
  organizations,
  tokens,
  onClose,
  onInvited,
  onAuthFailure,
}: OrgAutoInviteModalProps) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [targetMode, setTargetMode] = useState<TargetMode>('token');
  const [targetTokenId, setTargetTokenId] = useState('');
  const [targetUsername, setTargetUsername] = useState('');

  const [orgMode, setOrgMode] = useState<OrgMode>('single');
  const [selectedOrg, setSelectedOrg] = useState('');
  const [selectedMultiOrgs, setSelectedMultiOrgs] = useState<Set<string>>(new Set());

  const [submitting, setSubmitting] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [singleResult, setSingleResult] = useState<GitHubOrgInviteMemberResponse | null>(null);
  const [batchState, setBatchState] = useState<{
    total: number;
    completed: number;
    success: number;
    failed: number;
    stopped: boolean;
    items: BatchInviteLogItem[];
  } | null>(null);

  const stopRef = useRef(false);
  const mountedRef = useRef(true);

  const validOrgs = useMemo(
    () =>
      organizations
        .filter((o) => Boolean(o.org?.trim()))
        .map((o) => ({
          ...o,
          slug: o.org!.trim(),
          admins: getOrgAdminUsernames(o),
        })),
    [organizations]
  );

  const candidateTokens = useMemo(() => tokens.filter((t) => Boolean(t.id)), [tokens]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopRef.current = true;
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    stopRef.current = false;
    setStopping(false);
    setError(null);
    setSingleResult(null);
    setBatchState(null);
    setTargetUsername('');

    if (candidateTokens.length > 0) {
      setTargetMode('token');
      setTargetTokenId(candidateTokens[0].id || '');
    } else {
      setTargetMode('username');
      setTargetTokenId('');
    }

    if (initialOrg) {
      setOrgMode('single');
      setSelectedOrg(initialOrg);
      setSelectedMultiOrgs(new Set([initialOrg]));
    } else {
      setOrgMode(validOrgs.length > 1 ? 'multiple' : 'single');
      setSelectedOrg(validOrgs[0]?.slug || '');
      const orgsWithAdmin = validOrgs.filter((o) => o.admins.length > 0).map((o) => o.slug);
      setSelectedMultiOrgs(
        new Set(orgsWithAdmin.length > 0 ? orgsWithAdmin : validOrgs.map((o) => o.slug))
      );
    }
    // Reset only when modal opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialOrg]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const selectedOrgInfo = validOrgs.find((o) => o.slug === selectedOrg);
  const allMultiSelected = validOrgs.length > 0 && selectedMultiOrgs.size === validOrgs.length;

  const toggleMultiOrg = (slug: string) => {
    if (submitting) return;
    setSelectedMultiOrgs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const toggleAllMultiOrgs = () => {
    if (submitting) return;
    if (allMultiSelected) setSelectedMultiOrgs(new Set());
    else setSelectedMultiOrgs(new Set(validOrgs.map((o) => o.slug)));
  };

  const handleStop = () => {
    stopRef.current = true;
    setStopping(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSingleResult(null);
    setBatchState(null);

    if (validOrgs.length === 0) {
      setError('Chưa có Organization nào trong hệ thống.');
      return;
    }

    const payload: GitHubInviteOrgMemberRequest = {};
    if (targetMode === 'token') {
      if (!targetTokenId.trim()) {
        setError('Vui lòng chọn token đích cần mời.');
        return;
      }
      payload.targetTokenId = targetTokenId.trim();
    } else {
      const cleanUser = targetUsername.trim().replace(/^@/, '');
      if (!cleanUser) {
        setError('Vui lòng nhập GitHub username cần mời.');
        return;
      }
      payload.username = cleanUser;
    }

    if (orgMode === 'single') {
      const targetOrg = selectedOrg.trim();
      if (!targetOrg) {
        setError('Vui lòng chọn Organization.');
        return;
      }

      setSubmitting(true);
      try {
        const res = await executeApi(
          v1.inviteMember({ org: encodeURIComponent(targetOrg) }, payload),
          serverConfig.useProxy
        );
        if (!mountedRef.current) return;
        setSingleResult(res);
        notify({
          tone: 'success',
          title: `Đã gửi lời mời vào ${res.org || targetOrg}`,
          description:
            res.message ||
            `${res.username ? `@${res.username}` : 'User'} · Trạng thái: ${res.state || 'pending'}`,
        });
        onInvited?.();
      } catch (err) {
        if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
          onAuthFailure(err.message);
          return;
        }
        if (mountedRef.current) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : `Không thể gửi lời mời vào organization "${targetOrg}".`
          );
        }
      } finally {
        if (mountedRef.current) setSubmitting(false);
      }
      return;
    }

    const targetOrgs = validOrgs
      .map((o) => o.slug)
      .filter((slug) => selectedMultiOrgs.has(slug));
    if (targetOrgs.length === 0) {
      setError('Vui lòng chọn ít nhất 1 Organization để gửi lời mời.');
      return;
    }

    stopRef.current = false;
    setStopping(false);
    setSubmitting(true);
    setBatchState({
      total: targetOrgs.length,
      completed: 0,
      success: 0,
      failed: 0,
      stopped: false,
      items: [],
    });

    let okCount = 0;
    let errCount = 0;
    let stoppedEarly = false;

    for (let i = 0; i < targetOrgs.length; i++) {
      if (stopRef.current || !mountedRef.current) {
        stoppedEarly = true;
        break;
      }

      const orgSlug = targetOrgs[i];
      try {
        const res = await executeApi(
          v1.inviteMember({ org: encodeURIComponent(orgSlug) }, payload),
          serverConfig.useProxy
        );
        okCount += 1;
        if (mountedRef.current) {
          setBatchState((prev) =>
            prev
              ? {
                  ...prev,
                  completed: i + 1,
                  success: prev.success + 1,
                  items: [
                    {
                      org: res.org || orgSlug,
                      status: 'success',
                      state: res.state,
                      role: res.role,
                      invitationUrl: res.invitationUrl,
                      message: res.message,
                    },
                    ...prev.items,
                  ],
                }
              : null
          );
        }
      } catch (err) {
        if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
          if (mountedRef.current) {
            setSubmitting(false);
            setStopping(false);
          }
          onAuthFailure(err.message);
          return;
        }
        errCount += 1;
        if (mountedRef.current) {
          setBatchState((prev) =>
            prev
              ? {
                  ...prev,
                  completed: i + 1,
                  failed: prev.failed + 1,
                  items: [
                    {
                      org: orgSlug,
                      status: 'error',
                      message:
                        err instanceof ApiClientError
                          ? err.message
                          : 'Không thể gửi lời mời vào org này.',
                    },
                    ...prev.items,
                  ],
                }
              : null
          );
        }
      }
    }

    if (!mountedRef.current) return;
    setSubmitting(false);
    setStopping(false);
    setBatchState((prev) => (prev ? { ...prev, stopped: stoppedEarly } : null));

    notify({
      tone: errCount === 0 && !stoppedEarly ? 'success' : okCount > 0 ? 'info' : 'error',
      title: stoppedEarly
        ? `Đã dừng gửi lời mời (${okCount}/${targetOrgs.length} thành công)`
        : `Đã gửi lời mời tới ${okCount}/${targetOrgs.length} Organization`,
      description: errCount > 0 ? `Thành công: ${okCount} · Lỗi: ${errCount}` : undefined,
    });
    if (okCount > 0) onInvited?.();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="org-auto-invite-title"
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 shrink-0">
              <UserPlus className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3
                id="org-auto-invite-title"
                className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 truncate"
              >
                Mời thành viên vào Organization
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Hệ thống tự động chọn token active của account admin trong Organization để gửi lời mời (member)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Đóng hộp thoại"
            className="cursor-pointer rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 disabled:opacity-50 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50/75 dark:bg-red-950/35 px-3.5 py-2.5 text-xs text-red-900 dark:text-red-300"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* 1. Target User */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Tài khoản cần mời <span className="text-red-500">*</span>
                </span>
                <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-medium">
                  <button
                    type="button"
                    disabled={submitting || candidateTokens.length === 0}
                    onClick={() => setTargetMode('token')}
                    className={`cursor-pointer inline-flex items-center gap-1 rounded-md px-2 py-1 transition-colors disabled:opacity-40 ${
                      targetMode === 'token'
                        ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <KeyRound className="h-3 w-3" />
                    Chọn từ Token
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => setTargetMode('username')}
                    className={`cursor-pointer inline-flex items-center gap-1 rounded-md px-2 py-1 transition-colors disabled:opacity-50 ${
                      targetMode === 'username'
                        ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <Users className="h-3 w-3" />
                    Nhập Username
                  </button>
                </div>
              </div>

              {targetMode === 'token' && candidateTokens.length > 0 ? (
                <select
                  value={targetTokenId}
                  disabled={submitting}
                  onChange={(e) => setTargetTokenId(e.target.value)}
                  aria-label="Chọn token đích cần mời"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
                >
                  {candidateTokens.map((t) => (
                    <option key={t.id} value={t.id || ''}>
                      {t.accountUsername ? `@${t.accountUsername}` : 'Chưa đồng bộ'}
                      {t.tokenPreview ? ` (${t.tokenPreview})` : ''}
                      {t.isSuperToken ? ' · Super Token' : ''}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  disabled={submitting}
                  value={targetUsername}
                  onChange={(e) => setTargetUsername(e.target.value)}
                  placeholder="Nhập GitHub username (ví dụ: octocat)"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 placeholder:font-sans placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
                />
              )}
            </div>

            {/* 2. Target Organization(s) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Organization đích ({validOrgs.length}) <span className="text-red-500">*</span>
                </span>
                {validOrgs.length > 1 && (
                  <div className="inline-flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-[11px] font-medium">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => setOrgMode('single')}
                      className={`cursor-pointer rounded-md px-2 py-1 transition-colors disabled:opacity-50 ${
                        orgMode === 'single'
                          ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      1 Org
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => setOrgMode('multiple')}
                      className={`cursor-pointer rounded-md px-2 py-1 transition-colors disabled:opacity-50 ${
                        orgMode === 'multiple'
                          ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      Nhiều Org ({selectedMultiOrgs.size})
                    </button>
                  </div>
                )}
              </div>

              {validOrgs.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 py-6 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
                  <Building2 className="mx-auto h-5 w-5 text-slate-400" />
                  <p className="mt-2 font-medium text-slate-700 dark:text-slate-300">
                    Chưa có Organization nào trong hệ thống.
                  </p>
                </div>
              ) : orgMode === 'single' ? (
                <div className="space-y-2">
                  <select
                    value={selectedOrg}
                    disabled={submitting}
                    onChange={(e) => setSelectedOrg(e.target.value)}
                    aria-label="Chọn Organization đích"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 disabled:opacity-60"
                  >
                    {validOrgs.map((o) => (
                      <option key={o.slug} value={o.slug}>
                        {o.slug}{' '}
                        {o.admins.length > 0
                          ? `(${o.admins.length} admin: ${o.admins.map((a) => `@${a}`).join(', ')})`
                          : '(chưa pull admin)'}
                      </option>
                    ))}
                  </select>
                  {selectedOrgInfo && selectedOrgInfo.admins.length === 0 && (
                    <div className="flex items-start gap-2 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/75 dark:bg-amber-950/25 px-3 py-2 text-[11px] text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span>
                        Organization này chưa có danh sách admin (<code className="font-mono">owner_account_usernames</code>). Hãy nhấn <strong>Pull thành viên</strong> trước để hệ thống tự tìm được token admin.
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 px-3.5 py-2 text-xs">
                    <label className="inline-flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={allMultiSelected}
                        disabled={submitting}
                        onChange={toggleAllMultiOrgs}
                        className="h-3.5 w-3.5 rounded border-slate-300 dark:border-slate-700 accent-blue-600"
                      />
                      <span>
                        Chọn tất cả ({selectedMultiOrgs.size}/{validOrgs.length})
                      </span>
                    </label>
                  </div>
                  <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                    {validOrgs.map((o) => {
                      const checked = selectedMultiOrgs.has(o.slug);
                      return (
                        <label
                          key={o.slug}
                          className="flex items-center justify-between gap-2.5 px-3.5 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer select-none"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={submitting}
                              onChange={() => toggleMultiOrg(o.slug)}
                              className="h-3.5 w-3.5 rounded border-slate-300 dark:border-slate-700 accent-blue-600 shrink-0"
                            />
                            <span className="font-mono font-medium text-slate-900 dark:text-slate-100 truncate">
                              {o.slug}
                            </span>
                          </div>
                          {o.admins.length > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 font-mono text-[10px] font-medium text-indigo-700 dark:text-indigo-300 shrink-0">
                              <Shield className="h-2.5 w-2.5" />
                              {o.admins.length} admin
                            </span>
                          ) : (
                            <span className="rounded bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300 shrink-0">
                              Chưa pull admin
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Single Invite Result */}
            {singleResult && (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/25 p-4 space-y-1.5 text-xs">
                <div className="flex items-start gap-2 text-emerald-900 dark:text-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-semibold">
                      {singleResult.message || 'Đã gửi lời mời thành công'}
                    </p>
                    <p className="text-emerald-800/90 dark:text-emerald-300/90">
                      User:{' '}
                      <span className="font-mono font-semibold">
                        @{singleResult.username || '—'}
                      </span>{' '}
                      · Org: <span className="font-mono font-semibold">{singleResult.org}</span> ·
                      Role: <span className="font-mono">{singleResult.role || 'member'}</span> ·
                      Trạng thái:{' '}
                      <span className="font-mono font-semibold">
                        {singleResult.state || 'pending'}
                      </span>
                    </p>
                    {singleResult.invitationUrl && (
                      <a
                        href={singleResult.invitationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-blue-600 dark:text-blue-400 hover:underline break-all"
                      >
                        <span>{singleResult.invitationUrl}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Batch Progress */}
            {batchState && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-[#090D16] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200">
                    {submitting
                      ? stopping
                        ? 'Đang dừng sau org hiện tại...'
                        : `Đang gửi lời mời (${batchState.completed}/${batchState.total})...`
                      : batchState.stopped
                        ? `Đã dừng (${batchState.completed}/${batchState.total})`
                        : `Hoàn tất (${batchState.completed}/${batchState.total})`}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-400">
                    OK:{' '}
                    <strong className="text-emerald-700 dark:text-emerald-400">
                      {batchState.success}
                    </strong>{' '}
                    · Lỗi:{' '}
                    <strong className="text-red-700 dark:text-red-400">{batchState.failed}</strong>
                  </span>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full bg-blue-600 dark:bg-blue-500 transition-all duration-150"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((batchState.completed / Math.max(1, batchState.total)) * 100)
                      )}%`,
                    }}
                  />
                </div>

                {batchState.items.length > 0 && (
                  <div className="max-h-36 overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-800 text-[11px]">
                    {batchState.items.map((item) => (
                      <div
                        key={item.org}
                        className="flex items-center justify-between gap-2 py-1.5"
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          {item.status === 'success' ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 text-red-600 dark:text-red-400 shrink-0" />
                          )}
                          <span className="font-mono font-medium text-slate-800 dark:text-slate-200 truncate">
                            {item.org}
                          </span>
                        </div>
                        {item.status === 'success' ? (
                          <span className="font-mono text-emerald-700 dark:text-emerald-400 shrink-0">
                            {item.state || 'pending'}
                          </span>
                        ) : (
                          <span
                            className="text-red-600 dark:text-red-400 truncate max-w-[180px]"
                            title={item.message}
                          >
                            {item.message}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 px-6 py-3.5 shrink-0">
            {submitting && orgMode === 'multiple' ? (
              <button
                type="button"
                onClick={handleStop}
                disabled={stopping}
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/50 disabled:opacity-50 transition-colors"
              >
                <Square className="h-3.5 w-3.5" />
                {stopping ? 'Đang dừng...' : 'Dừng gửi'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={submitting || validOrgs.length === 0}
                  className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 px-4 py-2 text-xs font-medium text-white disabled:opacity-50 transition-colors"
                >
                  {submitting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <UserPlus className="h-3.5 w-3.5" />
                  )}
                  {submitting
                    ? 'Đang gửi lời mời...'
                    : orgMode === 'multiple'
                      ? `Gửi lời mời (${selectedMultiOrgs.size} Org)`
                      : 'Gửi lời mời'}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
