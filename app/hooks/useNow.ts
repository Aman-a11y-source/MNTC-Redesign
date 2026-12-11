"use client";

import { useSyncExternalStore } from "react";

let cached = 0;
const snapshot = () => {
  // Rounded to the minute so the snapshot is stable between renders.
  const t = Math.floor(Date.now() / 60_000) * 60_000;
  if (t !== cached) cached = t;
  return cached;
};

/**
 * Current time (minute precision) on the client, `null` during SSR/hydration.
 * Lets static pages decide "upcoming vs past" in the visitor's browser, not at build time.
 */
export function useNow(intervalMs = 60_000): Date | null {
  const t = useSyncExternalStore(
    (onChange) => {
      const id = window.setInterval(onChange, intervalMs);
      return () => window.clearInterval(id);
    },
    snapshot,
    () => 0
  );
  return t ? new Date(t) : null;
}
