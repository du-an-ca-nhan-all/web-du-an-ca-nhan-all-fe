import {
  ApiClientError,
  executeApi,
  type BackendClient,
  type GitHubCreateForkRepoRequest,
} from '../../../api';
import { generateRandomRepoName } from '../../../utils/format';
import { isAuthApiError } from '../../../utils/github';
import { formatSourceRepoLabel, resolveSourceRepo } from './forkHelpers';
import type { BatchForkLogItem, LastCreatedRepoInfo } from './types';

export interface SingleForkParams {
  v1: BackendClient['v1'];
  useProxy: boolean;
  activeOrg: string;
  trimmedInputName: string;
  generatedNameUsed: boolean;
  trimmedSourceRepo: string;
  defaultBranchOnly: boolean;
  trimmedDomain: string;
}

export type SingleForkOutcome =
  | { status: 'success'; info: LastCreatedRepoInfo }
  | { status: 'auth-error'; message: string }
  | { status: 'error'; message: string };

export async function runSingleFork({
  v1,
  useProxy,
  activeOrg,
  trimmedInputName,
  generatedNameUsed,
  trimmedSourceRepo,
  defaultBranchOnly,
  trimmedDomain,
}: SingleForkParams): Promise<SingleForkOutcome> {
  const finalName = generatedNameUsed ? generateRandomRepoName(16) : trimmedInputName;
  const resolvedSourceRepo = resolveSourceRepo(trimmedSourceRepo);
  const payload: GitHubCreateForkRepoRequest = {
    name: finalName,
    sourceRepo: resolvedSourceRepo,
    defaultBranchOnly,
    ...(trimmedDomain ? { domain: trimmedDomain } : {}),
  };

  try {
    const result = await executeApi(
      v1.createForkRepository({ org: encodeURIComponent(activeOrg) }, payload),
      useProxy
    );
    return {
      status: 'success',
      info: {
        result,
        generatedNameUsed,
        submittedName: finalName,
      },
    };
  } catch (err) {
    if (isAuthApiError(err)) {
      return { status: 'auth-error', message: err.message };
    }
    return {
      status: 'error',
      message:
        err instanceof ApiClientError
          ? err.message
          : 'Không thể tạo repository fork. Vui lòng thử lại.',
    };
  }
}

export interface BatchForkParams {
  v1: BackendClient['v1'];
  useProxy: boolean;
  activeOrg: string;
  count: number;
  trimmedInputName: string;
  generatedNameUsed: boolean;
  trimmedSourceRepo: string;
  defaultBranchOnly: boolean;
  shouldStop: () => boolean;
  onItemComplete: (completed: number, item: BatchForkLogItem) => void;
}

export interface BatchForkOutcome {
  successCount: number;
  failedCount: number;
  stoppedEarly: boolean;
  latestInfo: LastCreatedRepoInfo | null;
  authFailureMessage: string | null;
}

export async function runBatchFork({
  v1,
  useProxy,
  activeOrg,
  count,
  trimmedInputName,
  generatedNameUsed,
  trimmedSourceRepo,
  defaultBranchOnly,
  shouldStop,
  onItemComplete,
}: BatchForkParams): Promise<BatchForkOutcome> {
  let successCount = 0;
  let failedCount = 0;
  let stoppedEarly = false;
  let latestInfo: LastCreatedRepoInfo | null = null;

  for (let i = 0; i < count; i++) {
    if (shouldStop()) {
      stoppedEarly = true;
      break;
    }

    const finalName = generatedNameUsed
      ? generateRandomRepoName(16)
      : `${trimmedInputName}-${i + 1}`;

    const resolvedSourceRepo = resolveSourceRepo(trimmedSourceRepo);
    const payload: GitHubCreateForkRepoRequest = {
      name: finalName,
      sourceRepo: resolvedSourceRepo,
      defaultBranchOnly,
    };

    try {
      const result = await executeApi(
        v1.createForkRepository({ org: encodeURIComponent(activeOrg) }, payload),
        useProxy
      );

      successCount += 1;
      latestInfo = { result, generatedNameUsed, submittedName: finalName };

      onItemComplete(i + 1, {
        index: i + 1,
        name: result.repoName || finalName,
        fullRepository: result.fullRepository || `${activeOrg}/${finalName}`,
        htmlUrl: result.htmlUrl,
        sourceRepo: result.sourceRepo || formatSourceRepoLabel(resolvedSourceRepo),
        status: 'success',
        message: result.message,
      });
    } catch (err) {
      if (isAuthApiError(err)) {
        return {
          successCount,
          failedCount,
          stoppedEarly,
          latestInfo,
          authFailureMessage: err.message,
        };
      }

      failedCount += 1;
      const errMsg =
        err instanceof ApiClientError ? err.message : 'Không thể tạo repository fork.';

      onItemComplete(i + 1, {
        index: i + 1,
        name: finalName,
        fullRepository: `${activeOrg}/${finalName}`,
        sourceRepo: formatSourceRepoLabel(resolvedSourceRepo),
        status: 'error',
        message: errMsg,
      });
    }
  }

  return {
    successCount,
    failedCount,
    stoppedEarly,
    latestInfo,
    authFailureMessage: null,
  };
}
