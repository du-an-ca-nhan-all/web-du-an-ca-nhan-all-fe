import {
  DEFAULT_SOURCE_REPO,
  MAX_BATCH_FORK_COUNT,
  RANDOM_SOURCE_REPO,
  REPO_NAME_PATTERN,
  SOURCE_REPO_PRESETS,
  type BatchForkLogItem,
  type ForkBatchState,
} from './types';

export function pickRandomSourceRepo(): string {
  const index = Math.floor(Math.random() * SOURCE_REPO_PRESETS.length);
  return SOURCE_REPO_PRESETS[index];
}

export function resolveSourceRepo(sourceRepo: string): string {
  const trimmed = sourceRepo.trim();
  if (!trimmed || trimmed === RANDOM_SOURCE_REPO) {
    return pickRandomSourceRepo();
  }
  return trimmed;
}

export function formatSourceRepoLabel(sourceRepo: string): string {
  const trimmed = sourceRepo.trim();
  if (!trimmed || trimmed === RANDOM_SOURCE_REPO) {
    return 'Ngẫu nhiên';
  }
  return trimmed.replace(/^https?:\/\/github\.com\//i, '');
}

export function isPresetSourceRepo(sourceRepo: string): boolean {
  return (SOURCE_REPO_PRESETS as readonly string[]).includes(sourceRepo);
}

export function parseClampedForkCount(rawInput: string): number {
  const num = Number.parseInt(rawInput.trim(), 10);
  if (!Number.isFinite(num) || num < 1) return 1;
  return Math.min(num, MAX_BATCH_FORK_COUNT);
}

export interface ValidatedForkInput {
  count: number;
  trimmedInputName: string;
  generatedNameUsed: boolean;
  trimmedDomain: string;
  trimmedSourceRepo: string;
}

export type ForkValidationResult =
  | { ok: true; value: ValidatedForkInput }
  | { ok: false; error: string };

export function validateForkInput(params: {
  activeOrg: string;
  forkCountInput: string;
  repoName: string;
  domain: string;
  sourceRepo: string;
}): ForkValidationResult {
  if (!params.activeOrg) {
    return { ok: false, error: 'Vui lòng chọn hoặc nhập tên Organization đích.' };
  }

  const rawCount = Number.parseInt(params.forkCountInput.trim(), 10);
  if (!Number.isFinite(rawCount) || rawCount < 1 || rawCount > MAX_BATCH_FORK_COUNT) {
    return {
      ok: false,
      error: `Số lượng tạo phải là số nguyên từ 1 đến ${MAX_BATCH_FORK_COUNT}.`,
    };
  }

  const trimmedInputName = params.repoName.trim();
  const generatedNameUsed = trimmedInputName.length === 0;

  if (!generatedNameUsed && !REPO_NAME_PATTERN.test(trimmedInputName)) {
    return {
      ok: false,
      error:
        'Tên repository chỉ được phép chứa chữ cái (a-z, A-Z), chữ số (0-9) và ký tự _ . -',
    };
  }

  return {
    ok: true,
    value: {
      count: rawCount,
      trimmedInputName,
      generatedNameUsed,
      trimmedDomain: rawCount === 1 ? params.domain.trim() : '',
      trimmedSourceRepo: params.sourceRepo.trim() || DEFAULT_SOURCE_REPO,
    },
  };
}

export function appendBatchProgress(
  prev: ForkBatchState | null,
  completed: number,
  item: BatchForkLogItem
): ForkBatchState | null {
  if (!prev) return null;
  return {
    ...prev,
    completed,
    success: prev.success + (item.status === 'success' ? 1 : 0),
    failed: prev.failed + (item.status === 'error' ? 1 : 0),
    items: [item, ...prev.items],
  };
}

export function buildBatchToastPayload(params: {
  activeOrg: string;
  count: number;
  successCount: number;
  failedCount: number;
  stoppedEarly: boolean;
}): { tone: 'success' | 'info' | 'error'; title: string; description: string } {
  const { activeOrg, count, successCount, failedCount, stoppedEarly } = params;
  return {
    tone: failedCount === 0 && !stoppedEarly ? 'success' : successCount > 0 ? 'info' : 'error',
    title: stoppedEarly
      ? `Đã dừng tạo hàng loạt (${successCount}/${count} thành công)`
      : `Hoàn tất tạo ${successCount}/${count} repo từ fork`,
    description:
      failedCount > 0
        ? `Organization: ${activeOrg} · Thành công: ${successCount} · Lỗi: ${failedCount}`
        : `Organization: ${activeOrg}`,
  };
}
