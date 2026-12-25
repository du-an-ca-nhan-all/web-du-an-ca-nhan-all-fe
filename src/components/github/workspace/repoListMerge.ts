import type { RepositoryEntity } from '../../../api';

export function upsertRepositoryEntry(
  byKey: Map<string, RepositoryEntity>,
  item: RepositoryEntity,
  fallbackOrg: string
) {
  const org = (item.org || fallbackOrg).trim();
  const rName = (
    item.repoName ||
    (item.fullRepository?.includes('/')
      ? item.fullRepository.split('/')[1]
      : item.fullRepository) ||
    ''
  ).trim();
  const fullRepository = (
    item.fullRepository || (org && rName ? `${org}/${rName}` : '')
  ).trim();
  if (!fullRepository) return;

  const key = fullRepository.toLowerCase();
  const existing = byKey.get(key);
  if (!existing) {
    byKey.set(key, {
      id: item.id,
      org: org || fullRepository.split('/')[0] || '',
      repoName: rName || fullRepository,
      fullRepository,
      domain: item.domain ?? undefined,
      createdAt: item.createdAt,
      existenceStatus: item.existenceStatus,
      existenceCheckedAt: item.existenceCheckedAt,
      existenceMessage: item.existenceMessage,
    });
    return;
  }

  byKey.set(key, {
    id: existing.id ?? item.id,
    org: existing.org || org,
    repoName: existing.repoName || rName,
    fullRepository: existing.fullRepository || fullRepository,
    domain: existing.domain || item.domain || undefined,
    createdAt: existing.createdAt || item.createdAt,
    existenceStatus: existing.existenceStatus ?? item.existenceStatus,
    existenceCheckedAt: existing.existenceCheckedAt ?? item.existenceCheckedAt,
    existenceMessage: existing.existenceMessage ?? item.existenceMessage,
  });
}

export function sortRepositories(entries: RepositoryEntity[]): RepositoryEntity[] {
  return entries.sort((a, b) => {
    const idDiff = (b.id ?? -1) - (a.id ?? -1);
    if (idDiff !== 0) return idDiff;
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeB - timeA;
  });
}

export function mergeNormalizedRepos(
  items: RepositoryEntity[],
  fallbackOrg: string
): RepositoryEntity[] {
  const byKey = new Map<string, RepositoryEntity>();
  items.forEach((item) => upsertRepositoryEntry(byKey, item, fallbackOrg));
  return sortRepositories(Array.from(byKey.values()));
}
