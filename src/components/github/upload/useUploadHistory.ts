import { useCallback, useEffect, useState } from 'react';
import type { UploadedHistoryEntry } from './types';
import { loadUploadHistory, MAX_HISTORY_ITEMS, saveUploadHistory } from './uploadUtils';

export function useUploadHistory() {
  const [history, setHistory] = useState<UploadedHistoryEntry[]>([]);
  const [latestEntry, setLatestEntry] = useState<UploadedHistoryEntry | null>(null);
  const [brokenPreviewIds, setBrokenPreviewIds] = useState<Record<string, boolean>>({});

  // SSR-safe localStorage hydration after mount
  useEffect(() => {
    const stored = loadUploadHistory();
    if (stored.length > 0) {
      setHistory(stored);
      setLatestEntry(stored[0] ?? null);
    }
  }, []);

  const prependHistoryEntries = useCallback((entriesNewestFirst: UploadedHistoryEntry[]) => {
    if (entriesNewestFirst.length === 0) return;
    setLatestEntry(entriesNewestFirst[0]);
    setHistory((prev) => {
      const next = [...entriesNewestFirst, ...prev].slice(0, MAX_HISTORY_ITEMS);
      saveUploadHistory(next);
      return next;
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    setLatestEntry(null);
    saveUploadHistory([]);
  }, []);

  const handleRemoveHistoryItem = useCallback(
    (id: string) => {
      setHistory((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveUploadHistory(next);
        if (latestEntry?.id === id) {
          setLatestEntry(next[0] ?? null);
        }
        return next;
      });
    },
    [latestEntry?.id]
  );

  const markPreviewBroken = useCallback((entryId: string) => {
    setBrokenPreviewIds((prev) => ({ ...prev, [entryId]: true }));
  }, []);

  return {
    history,
    latestEntry,
    setLatestEntry,
    brokenPreviewIds,
    prependHistoryEntries,
    handleClearHistory,
    handleRemoveHistoryItem,
    markPreviewBroken,
  };
}
