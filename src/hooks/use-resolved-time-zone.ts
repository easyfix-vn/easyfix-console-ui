"use client";

import { useCallback, useMemo, useState } from "react";
import { useConfig } from "../components/ui/config-context";
import { normalizeDateTimeZone } from "../lib/date-time-zone";

type TimeZoneSettings = {
  timeZone?: string;
  defaultTimeZone?: string;
  onTimeZoneChange?: (timeZone: string) => void;
};

export function useResolvedTimeZone({
  timeZone,
  defaultTimeZone,
  onTimeZoneChange,
}: TimeZoneSettings) {
  const { timeZone: configTimeZone } = useConfig();
  const fallback = defaultTimeZone ?? configTimeZone;
  const [selection, setSelection] = useState<{ fallback: string; value: string }>();

  // Only keep a local override for its original default. Switching away and
  // back to the same provider timezone must not resurrect an old choice.
  if (selection && (timeZone !== undefined || selection.fallback !== fallback)) {
    setSelection(undefined);
  }

  const source = timeZone ?? selection?.value ?? fallback;
  const resolvedTimeZone = useMemo(() => normalizeDateTimeZone(source), [source]);
  const updateTimeZone = useCallback(
    (nextTimeZone: string) => {
      const normalized = normalizeDateTimeZone(nextTimeZone);
      if (timeZone === undefined) setSelection({ fallback, value: normalized });
      onTimeZoneChange?.(normalized);
      return normalized;
    },
    [fallback, onTimeZoneChange, timeZone],
  );

  return { resolvedTimeZone, updateTimeZone };
}
