import { useEffect, useMemo, useState } from 'react';
import { useEscapeKey } from '../../../hooks/useEscapeKey';
import {
  buildDefaultConfigPayload,
  buildTargetList,
  computeBatchStats,
  normalizeRootDomain,
} from './batchUtils';
import type { BatchDefaultConfigModalProps, BatchTargetRepo } from './types';
import { useBatchRunner } from './useBatchRunner';

export function useBatchDefaultConfig({
  open,
  candidates,
  fallbackOrg,
  rootDomains,
  onClose,
  onProgressOrDone,
  onAuthFailure,
}: Omit<BatchDefaultConfigModalProps, 'scopeLabel'>) {
  // Snapshot targets when modal opens so live parent refreshes don't mutate the visible progress list
  const [targets, setTargets] = useState<BatchTargetRepo[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());

  const [useCustomRootDomain, setUseCustomRootDomain] = useState(false);
  const [selectedRootDomainId, setSelectedRootDomainId] = useState('');
  const [customRootDomain, setCustomRootDomain] = useState('');
  const [delayMs, setDelayMs] = useState<number>(300);
  const [validationError, setValidationError] = useState<string | null>(null);

  const runner = useBatchRunner({ onProgressOrDone, onAuthFailure });

  useEffect(() => {
    if (!open) return;
    const list = buildTargetList(candidates, fallbackOrg);
    setTargets(list);
    setSelectedKeys(new Set(list.map((t) => t.key)));
    setValidationError(null);
    runner.resetRunner();

    if (rootDomains.length > 0) {
      setUseCustomRootDomain(false);
      setSelectedRootDomainId(String(rootDomains[0].id ?? ''));
    } else {
      setUseCustomRootDomain(true);
      setSelectedRootDomainId('');
    }
    setCustomRootDomain('');
    // Only snapshot when modal transitions to open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEscapeKey(open && !runner.running, onClose);

  const selectedEntity = useMemo(
    () => rootDomains.find((d) => String(d.id) === selectedRootDomainId),
    [rootDomains, selectedRootDomainId]
  );

  const previewRootDomain = normalizeRootDomain(
    useCustomRootDomain || rootDomains.length === 0
      ? customRootDomain
      : selectedEntity?.domain || ''
  );

  const selectedTargets = useMemo(
    () => targets.filter((t) => selectedKeys.has(t.key)),
    [targets, selectedKeys]
  );

  const failedTargets = useMemo(
    () =>
      targets.filter((t) => {
        const status = runner.results[t.key]?.status;
        return status === 'error' || status === 'skipped';
      }),
    [targets, runner.results]
  );

  const allSelected = targets.length > 0 && selectedKeys.size === targets.length;
  const stats = useMemo(
    () => computeBatchStats(targets, runner.results, selectedTargets.length),
    [targets, runner.results, selectedTargets.length]
  );

  const toggleAll = () => {
    if (runner.running) return;
    setSelectedKeys(allSelected ? new Set() : new Set(targets.map((t) => t.key)));
  };

  const toggleOne = (key: string) => {
    if (runner.running) return;
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const runBatch = async (queue: BatchTargetRepo[]) => {
    setValidationError(null);
    if (queue.length === 0) {
      setValidationError('Chưa có repository nào được chọn để cấu hình.');
      return;
    }

    const { payload, error } = buildDefaultConfigPayload({
      useCustomRootDomain,
      rootDomainsCount: rootDomains.length,
      customRootDomain,
      selectedEntity,
    });
    if (!payload) {
      setValidationError(error);
      return;
    }

    await runner.executeBatch(queue, payload, delayMs);
  };

  return {
    targets,
    selectedKeys,
    results: runner.results,
    useCustomRootDomain,
    setUseCustomRootDomain,
    selectedRootDomainId,
    setSelectedRootDomainId,
    customRootDomain,
    setCustomRootDomain,
    delayMs,
    setDelayMs,
    running: runner.running,
    stopping: runner.stopping,
    hasFinishedRun: runner.hasFinishedRun,
    validationError,
    previewRootDomain,
    selectedTargets,
    failedTargets,
    allSelected,
    stats,
    toggleAll,
    toggleOne,
    runBatch,
    handleStop: runner.handleStop,
  };
}
