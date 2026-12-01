import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ApiClientError,
  executeApi,
  useBackendClient,
  type GitHubAccessibleOrgResponse,
  type GitHubImportOrganizationsResponse,
  type GitHubTokenResponse,
} from '../../../api';
import { useAuth } from '../../../context/AuthContext';
import { useToast } from '../../../context/ToastContext';
import { isAuthApiError } from '../../../utils/github';

export type OrgImportFilter = 'all' | 'not_imported' | 'imported';

interface UseImportOrgsParams {
  token: GitHubTokenResponse | null;
  onImported: (result: GitHubImportOrganizationsResponse) => void;
  onAuthFailure: (message: string) => void;
}

export function useImportOrgs({
  token,
  onImported,
  onAuthFailure,
}: UseImportOrgsParams) {
  const { serverConfig } = useAuth();
  const { v1 } = useBackendClient();
  const { notify } = useToast();

  const [orgs, setOrgs] = useState<GitHubAccessibleOrgResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<OrgImportFilter>('all');
  const [selectedOrgs, setSelectedOrgs] = useState<Set<string>>(new Set());

  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importResult, setImportResult] = useState<GitHubImportOrganizationsResponse | null>(null);

  const tokenId = token?.id || '';
  const mountedRef = useRef(true);
  const loadRequestIdRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadAccessibleOrgs = useCallback(async () => {
    if (!tokenId) return;
    const requestId = ++loadRequestIdRef.current;
    setLoading(true);
    setError(null);
    try {
      const list = await executeApi(
        v1.getAccessibleOrganizations({ id: encodeURIComponent(tokenId) }),
        serverConfig.useProxy
      );
      if (!mountedRef.current || loadRequestIdRef.current !== requestId) return;
      const safeList = Array.isArray(list) ? list : [];
      setOrgs(safeList);
      setSelectedOrgs((prev) => {
        const next = new Set<string>();
        const unimportedSlugs = new Set(
          safeList.filter((o) => o.org && !o.imported).map((o) => o.org!)
        );
        prev.forEach((slug) => {
          if (unimportedSlugs.has(slug)) next.add(slug);
        });
        return next;
      });
    } catch (err) {
      if (!mountedRef.current || loadRequestIdRef.current !== requestId) return;
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể tải danh sách GitHub organizations từ token này.'
      );
      setOrgs([]);
    } finally {
      if (mountedRef.current && loadRequestIdRef.current === requestId) {
        setLoading(false);
      }
    }
  }, [tokenId, v1, serverConfig.useProxy, onAuthFailure]);

  useEffect(() => {
    if (!token) return;
    setSearch('');
    setFilter('all');
    setSelectedOrgs(new Set());
    setImportError(null);
    setImportResult(null);
    void loadAccessibleOrgs();
  }, [token, loadAccessibleOrgs]);

  const unimportedOrgs = useMemo(
    () => orgs.filter((o) => Boolean(o.org) && !o.imported),
    [orgs]
  );

  const importedCount = orgs.length - unimportedOrgs.length;

  const visibleOrgs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orgs.filter((item) => {
      if (filter === 'imported' && !item.imported) return false;
      if (filter === 'not_imported' && item.imported) return false;
      if (q) {
        const hay =
          `${item.org ?? ''} ${item.name ?? ''} ${item.description ?? ''} ${item.githubOrgId ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orgs, search, filter]);

  const toggleOrg = useCallback((slug: string) => {
    setSelectedOrgs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }, []);

  const handleSelectAllVisibleUnimported = useCallback(() => {
    setSelectedOrgs((prev) => {
      const next = new Set(prev);
      visibleOrgs.forEach((o) => {
        if (o.org && !o.imported) next.add(o.org);
      });
      return next;
    });
  }, [visibleOrgs]);

  const handleClearSelection = useCallback(() => {
    setSelectedOrgs(new Set());
  }, []);

  const handleImport = useCallback(async () => {
    if (!tokenId || selectedOrgs.size === 0) return;
    setImporting(true);
    setImportError(null);
    setImportResult(null);

    try {
      const result = await executeApi(
        v1.importSelectedOrganizations(
          { id: encodeURIComponent(tokenId) },
          { orgs: Array.from(selectedOrgs) }
        ),
        serverConfig.useProxy
      );
      if (!mountedRef.current) return;
      setImportResult(result);
      setSelectedOrgs(new Set());

      const newlyImported = result.importedCount ?? result.imported?.length ?? 0;
      const skipped = result.skippedCount ?? 0;
      const notAccessible = result.notAccessibleCount ?? 0;

      notify({
        tone: newlyImported > 0 ? 'success' : 'info',
        title: `Import Organization hoàn tất (${newlyImported} mới)`,
        description:
          skipped > 0 || notAccessible > 0
            ? `Bỏ qua đã tồn tại: ${skipped} · Không có quyền: ${notAccessible}`
            : 'Đã đồng bộ vào bảng organizations.',
      });

      onImported(result);
      void loadAccessibleOrgs();
    } catch (err) {
      if (!mountedRef.current) return;
      if (isAuthApiError(err)) {
        onAuthFailure(err.message);
        return;
      }
      setImportError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể import các organization đã chọn.'
      );
    } finally {
      if (mountedRef.current) {
        setImporting(false);
      }
    }
  }, [tokenId, selectedOrgs, v1, serverConfig.useProxy, notify, onImported, loadAccessibleOrgs, onAuthFailure]);

  return {
    orgs,
    loading,
    error,
    search,
    setSearch,
    filter,
    setFilter,
    selectedOrgs,
    importing,
    importError,
    importResult,
    unimportedOrgs,
    importedCount,
    visibleOrgs,
    loadAccessibleOrgs,
    toggleOrg,
    handleSelectAllVisibleUnimported,
    handleClearSelection,
    handleImport,
  };
}
