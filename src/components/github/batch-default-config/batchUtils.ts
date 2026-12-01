import type {
  GitHubRepoDefaultConfigRequest,
  RepositoryEntity,
  RootDomainEntity,
} from '../../../api';
import type { BatchItemResult, BatchProgressStats, BatchTargetRepo } from './types';

export function buildTargetList(
  candidates: RepositoryEntity[],
  fallbackOrg: string
): BatchTargetRepo[] {
  const result: BatchTargetRepo[] = [];
  const seen = new Set<string>();

  for (const repo of candidates) {
    if (repo.domain?.trim()) continue;
    const rawFull = (repo.fullRepository || '').trim();
    const org = (
      repo.org ||
      (rawFull.includes('/') ? rawFull.split('/')[0] : '') ||
      fallbackOrg
    ).trim();
    const repoName = (
      repo.repoName ||
      (rawFull.includes('/') ? rawFull.split('/').slice(1).join('/') : rawFull)
    ).trim();
    if (!org || !repoName) continue;

    const fullRepository = `${org}/${repoName}`;
    const key = fullRepository.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    result.push({ key, org, repoName, fullRepository });
  }

  return result;
}

export function normalizeRootDomain(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '');
}

export function buildDefaultConfigPayload(params: {
  useCustomRootDomain: boolean;
  rootDomainsCount: number;
  customRootDomain: string;
  selectedEntity?: RootDomainEntity;
}): { payload: GitHubRepoDefaultConfigRequest | null; error: string | null } {
  const { useCustomRootDomain, rootDomainsCount, customRootDomain, selectedEntity } = params;
  const payload: GitHubRepoDefaultConfigRequest = {};

  if (useCustomRootDomain || rootDomainsCount === 0) {
    const clean = normalizeRootDomain(customRootDomain);
    if (!clean) {
      return {
        payload: null,
        error: 'Vui lòng nhập hoặc chọn một root domain trước khi chạy.',
      };
    }
    payload.rootDomain = clean;
    return { payload, error: null };
  }

  if (selectedEntity?.id !== undefined) {
    payload.rootDomainId = selectedEntity.id;
    if (selectedEntity.domain) {
      payload.rootDomain = selectedEntity.domain;
    }
    return { payload, error: null };
  }

  return {
    payload: null,
    error: 'Vui lòng chọn một root domain hợp lệ.',
  };
}

export function computeBatchStats(
  targets: BatchTargetRepo[],
  results: Record<string, BatchItemResult>,
  selectedCount: number
): BatchProgressStats {
  let successCount = 0;
  let errorCount = 0;
  let skippedCount = 0;
  let doneCount = 0;
  let runningTargetKey: string | null = null;

  for (const target of targets) {
    const result = results[target.key];
    if (!result) continue;
    if (result.status === 'running') runningTargetKey = target.key;
    if (result.status === 'success') {
      successCount += 1;
      doneCount += 1;
    } else if (result.status === 'error') {
      errorCount += 1;
      doneCount += 1;
    } else if (result.status === 'skipped') {
      skippedCount += 1;
    }
  }

  const totalToProcess = Object.keys(results).length || selectedCount;
  const progressPercent =
    totalToProcess > 0 ? Math.min(100, Math.round((doneCount / totalToProcess) * 100)) : 0;

  return {
    successCount,
    errorCount,
    skippedCount,
    doneCount,
    totalToProcess,
    progressPercent,
    runningTargetKey,
  };
}
