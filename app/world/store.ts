"use client";

/**
 * Shared state between the HTML pages and the 3D world (one module-level store, so it works
 * across the page tree and the <Canvas> renderer).
 *
 * `world` is mutable and read every frame by the 3D scene (scroll, pointer).
 * `setWorld()` changes values React components care about and notifies `useWorld()` subscribers.
 */

import { useSyncExternalStore } from "react";

export type StationId = "origin" | "galaxy" | "closeup" | "library" | "archive" | "constellation" | "void";

export interface WorldState {
  /** Station the current page belongs to (null until a page registers). */
  station: StationId | null;
  /** Station-specific data from the page, e.g. the event id or active filters. */
  params: Record<string, unknown>;
  /** Raw page scroll progress 0..1 (written on scroll; read per frame). */
  scroll: number;
  /** Camera position, written every frame (shown in the HUD). */
  cam: { x: number; y: number; z: number };
  /** Pointer in normalised device coords (-1..1), for parallax. */
  pointer: { x: number; y: number };
  /** Label of the 3D object under the pointer, shown by the cursor. */
  hover: string | null;
  /** True while the camera flies between stations. */
  flying: boolean;
  /** The world has rendered its first frame. */
  ready: boolean;
  /** First visit this session: the loader is showing and the camera waits high above the ∞. */
  intro: boolean;
  /** The loader has finished (or never ran). */
  booted: boolean;
  /** Rendering tier, decided once at start. */
  tier: "high" | "low";
}

export const world: WorldState = {
  station: null,
  params: {},
  scroll: 0,
  cam: { x: 0, y: 320, z: 140 },
  pointer: { x: 0, y: 0 },
  hover: null,
  flying: false,
  ready: false,
  intro: false,
  booted: false,
  tier: "high",
};

const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export function setWorld(patch: Partial<WorldState>) {
  let changed = false;
  for (const k in patch) {
    const key = k as keyof WorldState;
    if (world[key] !== patch[key]) {
      (world as unknown as Record<string, unknown>)[key] = patch[key];
      changed = true;
    }
  }
  if (changed) listeners.forEach((l) => l());
}

/** Subscribe to part of the world state. The selector must return a primitive or a stored object. */
export function useWorld<T>(select: (w: WorldState) => T): T {
  return useSyncExternalStore(subscribe, () => select(world), () => select(world));
}

/** Small typed helper for station params. */
export function param<T>(key: string, fallback: T): T {
  const v = world.params[key];
  return (v === undefined ? fallback : v) as T;
}
