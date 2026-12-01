import { useCallback, useEffect, useRef, useState } from 'react';

export function useCopyFeedback(durationMs = 1800) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copyText = useCallback(
    async (text: string | null | undefined, key?: string): Promise<boolean> => {
      if (!text) return false;
      try {
        await navigator.clipboard.writeText(text);
        const activeKey = key ?? text;
        setCopiedKey(activeKey);
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          setCopiedKey((prev) => (prev === activeKey ? null : prev));
          timerRef.current = null;
        }, durationMs);
        return true;
      } catch (err) {
        console.warn('[Clipboard] Unable to copy text to clipboard:', err);
        return false;
      }
    },
    [durationMs]
  );

  return { copiedKey, copyText };
}
