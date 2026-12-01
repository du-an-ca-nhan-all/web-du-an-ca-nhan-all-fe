import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { BatchMode, BatchProgress } from './types';
import { isAuthApiError } from './utils';

export interface SequentialBatchRunnerEnv {
  tokenId: string;
  stopRef: MutableRefObject<boolean>;
  mountedRef: MutableRefObject<boolean>;
  activeTokenIdRef: MutableRefObject<string>;
  setBatchProgress: Dispatch<SetStateAction<BatchProgress | null>>;
  setStopping: Dispatch<SetStateAction<boolean>>;
  setError: Dispatch<SetStateAction<string | null>>;
  onAuthFailure: (message: string) => void;
  notify: (payload: {
    tone: 'success' | 'info' | 'error';
    title: string;
    description?: string;
  }) => void;
}

export interface SequentialBatchConfig<T> {
  mode: BatchMode;
  targets: T[];
  setActiveKey: Dispatch<SetStateAction<string | null>>;
  getItemKey: (item: T) => string;
  executeItem: (item: T, key: string, runTokenId: string) => Promise<boolean>;
  onItemError: (item: T, key: string, err: unknown) => void;
  commitProgress: () => void;
  syncFinal: () => void;
  buildSummaryToast: (
    okCount: number,
    issueCount: number,
    stoppedEarly: boolean,
    total: number
  ) => { title: string; description: string };
}

export async function runSequentialBatch<T>(
  env: SequentialBatchRunnerEnv,
  config: SequentialBatchConfig<T>
): Promise<void> {
  const runTokenId = env.tokenId;
  if (!runTokenId || config.targets.length === 0) return;

  const isStillActive = () =>
    env.mountedRef.current && env.activeTokenIdRef.current === runTokenId;

  env.stopRef.current = false;
  env.setStopping(false);
  env.setError(null);
  env.setBatchProgress({
    mode: config.mode,
    completed: 0,
    total: config.targets.length,
    ok: 0,
    issues: 0,
  });

  let okCount = 0;
  let issueCount = 0;
  let stoppedEarly = false;

  for (let i = 0; i < config.targets.length; i++) {
    if (env.stopRef.current || !isStillActive()) {
      stoppedEarly = true;
      break;
    }

    const item = config.targets[i];
    const key = config.getItemKey(item);
    config.setActiveKey(key);

    try {
      const isOk = await config.executeItem(item, key, runTokenId);
      if (isOk) okCount += 1;
      else issueCount += 1;
    } catch (err) {
      if (isAuthApiError(err)) {
        if (isStillActive()) {
          config.setActiveKey(null);
          env.setBatchProgress(null);
          env.setStopping(false);
        }
        env.onAuthFailure(err.message);
        return;
      }
      issueCount += 1;
      config.onItemError(item, key, err);
    }

    if (isStillActive()) {
      config.commitProgress();
      env.setBatchProgress({
        mode: config.mode,
        completed: i + 1,
        total: config.targets.length,
        ok: okCount,
        issues: issueCount,
      });
    }
  }

  if (!isStillActive()) return;
  config.setActiveKey(null);
  env.setBatchProgress(null);
  env.setStopping(false);
  config.syncFinal();

  const toast = config.buildSummaryToast(
    okCount,
    issueCount,
    stoppedEarly,
    config.targets.length
  );
  env.notify({
    tone: issueCount === 0 && !stoppedEarly ? 'success' : 'info',
    title: toast.title,
    description: toast.description,
  });
}
