import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useEscapeKey } from '../../../hooks/useEscapeKey';
import type {
  BatchProgress,
  OrgResultsMap,
  RepoResultsMap,
  ResultTab,
  StatusFilter,
  TokenAccessCheckModalProps,
} from './types';
import {
  computeAccessSummary,
  filterMissingAccessOrgs,
  filterScopedRepos,
  filterVisibleOrgs,
  filterVisibleRepos,
  normalizeOrganizations,
  normalizeRepositories,
} from './utils';
import { useTokenAccessBatchActions } from './useTokenAccessBatchActions';
import { useTokenAccessSingleActions } from './useTokenAccessSingleActions';

export function useTokenAccessCheck({
  token,
  organizations,
  repositories,
  initialCache,
  onCacheUpdated,
  onClose,
  onAuthFailure,
}: TokenAccessCheckModalProps) {
  const [activeTab, setActiveTab] = useState<ResultTab>('organizations');
  const [selectedRepoOrg, setSelectedRepoOrg] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');

  const [orgResults, setOrgResults] = useState<OrgResultsMap>({});
  const [repoResults, setRepoResults] = useState<RepoResultsMap>({});

  const [checkingOrgKey, setCheckingOrgKey] = useState<string | null>(null);
  const [checkingRepoKey, setCheckingRepoKey] = useState<string | null>(null);
  const [grantingOrgKey, setGrantingOrgKey] = useState<string | null>(null);
  const [batchProgress, setBatchProgress] = useState<BatchProgress | null>(null);
  const [stopping, setStopping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tokenId = token?.id || '';

  const stopRef = useRef(false);
  const mountedRef = useRef(true);
  const activeTokenIdRef = useRef(tokenId);
  activeTokenIdRef.current = tokenId;

  const onCacheUpdatedRef = useRef(onCacheUpdated);
  onCacheUpdatedRef.current = onCacheUpdated;

  const orgResultsRef = useRef(orgResults);
  orgResultsRef.current = orgResults;
  const repoResultsRef = useRef(repoResults);
  repoResultsRef.current = repoResults;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopRef.current = true;
    };
  }, []);

  useEffect(() => {
    if (!tokenId) return;
    stopRef.current = false;
    setStopping(false);
    setBatchProgress(null);
    setCheckingOrgKey(null);
    setCheckingRepoKey(null);
    setGrantingOrgKey(null);
    setActiveTab('organizations');
    setSelectedRepoOrg('');
    setStatusFilter('all');
    setSearch('');
    setError(null);
    setOrgResults(initialCache?.orgs ? { ...initialCache.orgs } : {});
    setRepoResults(initialCache?.repos ? { ...initialCache.repos } : {});

    return () => {
      stopRef.current = true;
    };
    // Only reset when switching to a different token
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokenId]);

  const isRunning = Boolean(
    checkingOrgKey || checkingRepoKey || grantingOrgKey || batchProgress
  );

  useEscapeKey(Boolean(tokenId) && !isRunning, onClose);

  const normalizedOrgs = useMemo(
    () => normalizeOrganizations(organizations),
    [organizations]
  );

  const normalizedRepos = useMemo(
    () => normalizeRepositories(repositories),
    [repositories]
  );

  const scopedRepos = useMemo(
    () => filterScopedRepos(normalizedRepos, selectedRepoOrg),
    [normalizedRepos, selectedRepoOrg]
  );

  const missingAccessOrgs = useMemo(
    () => filterMissingAccessOrgs(normalizedOrgs, orgResults),
    [normalizedOrgs, orgResults]
  );

  const visibleOrgs = useMemo(
    () => filterVisibleOrgs(normalizedOrgs, orgResults, statusFilter, search),
    [normalizedOrgs, orgResults, statusFilter, search]
  );

  const visibleRepos = useMemo(
    () => filterVisibleRepos(scopedRepos, repoResults, statusFilter, search),
    [scopedRepos, repoResults, statusFilter, search]
  );

  const summary = useMemo(
    () => computeAccessSummary(orgResults, scopedRepos, repoResults),
    [orgResults, scopedRepos, repoResults]
  );

  const syncCacheToParent = useCallback(
    (nextOrgs: OrgResultsMap, nextRepos: RepoResultsMap) => {
      if (tokenId && onCacheUpdatedRef.current) {
        onCacheUpdatedRef.current(tokenId, { orgs: nextOrgs, repos: nextRepos });
      }
    },
    [tokenId]
  );

  const singleActions = useTokenAccessSingleActions({
    token,
    tokenId,
    mountedRef,
    activeTokenIdRef,
    orgResultsRef,
    repoResultsRef,
    setOrgResults,
    setRepoResults,
    setCheckingOrgKey,
    setCheckingRepoKey,
    setGrantingOrgKey,
    setError,
    syncCacheToParent,
    onAuthFailure,
  });

  const batchActions = useTokenAccessBatchActions({
    token,
    tokenId,
    normalizedOrgs,
    missingAccessOrgs,
    scopedRepos,
    stopRef,
    mountedRef,
    activeTokenIdRef,
    orgResultsRef,
    repoResultsRef,
    setOrgResults,
    setRepoResults,
    setCheckingOrgKey,
    setCheckingRepoKey,
    setGrantingOrgKey,
    setBatchProgress,
    setStopping,
    setError,
    syncCacheToParent,
    onAuthFailure,
  });

  const handleSelectTab = (tab: ResultTab) => {
    setActiveTab(tab);
    setSearch('');
    setStatusFilter('all');
  };

  return {
    activeTab,
    selectedRepoOrg,
    statusFilter,
    search,
    orgResults,
    repoResults,
    checkingOrgKey,
    checkingRepoKey,
    grantingOrgKey,
    batchProgress,
    stopping,
    error,
    isRunning,
    normalizedOrgs,
    normalizedRepos,
    scopedRepos,
    missingAccessOrgs,
    visibleOrgs,
    visibleRepos,
    summary,
    setSelectedRepoOrg,
    setStatusFilter,
    setSearch,
    handleSelectTab,
    ...singleActions,
    ...batchActions,
  };
}
