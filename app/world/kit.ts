"use client";

/** Small helpers shared by the station scenes. */

import { useEffect, useMemo, useState } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { CanvasTexture, LinearFilter, SRGBColorSpace, TextureLoader, type Texture } from "three";
import { setWorld } from "./store";

// ───────────────────────── interaction ─────────────────────────

const UI = "a, button, input, select, textarea, label, summary, .panel, [data-ui]";

/** True when the pointer is over empty page space (not over real HTML controls or panels). */
export function throughHtml(e: ThreeEvent<PointerEvent | MouseEvent>) {
  const t = e.nativeEvent.target as Element | null;
  return !t || !t.closest?.(UI);
}

/** Ask the page to navigate (the HUD listens and uses the Next router). */
export function navigate(href: string) {
  window.dispatchEvent(new CustomEvent("mntc:navigate", { detail: href }));
}

/** Pointer handlers that show `label` in the cursor while hovering a 3D object. */
export function hoverProps(label: string, onChange?: (over: boolean) => void) {
  return {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      if (!throughHtml(e)) return;
      e.stopPropagation();
      setWorld({ hover: label });
      onChange?.(true);
    },
    onPointerOut: () => {
      setWorld({ hover: null });
      onChange?.(false);
    },
  };
}

// ───────────────────────── textures ─────────────────────────

const loader = typeof window !== "undefined" ? new TextureLoader() : null;
const cache = new Map<string, Texture>();
const pending = new Map<string, Promise<Texture>>();

export function loadTexture(url: string): Promise<Texture> {
  const hit = cache.get(url);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(url);
  if (!p) {
    p = new Promise<Texture>((resolve, reject) =>
      loader!.load(
        url,
        (t) => {
          t.colorSpace = SRGBColorSpace;
          t.anisotropy = 4;
          cache.set(url, t);
          pending.delete(url);
          resolve(t);
        },
        undefined,
        (err) => {
          pending.delete(url);
          reject(err);
        }
      )
    );
    pending.set(url, p);
  }
  return p;
}

/** Texture for `url`, or null until it has loaded (no Suspense, so nothing blinks). */
export function useLazyTexture(url: string | null): Texture | null {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!url || cache.has(url)) return;
    let alive = true;
    loadTexture(url).then(
      () => alive && setTick((n) => n + 1),
      () => {}
    );
    return () => {
      alive = false;
    };
  }, [url]);
  return url ? cache.get(url) ?? null : null;
}

// ───────────────────────── text drawn into textures ─────────────────────────

/** Font family names that next/font generated (read from the CSS variables on <html>). */
function family(kind: "display" | "body" | "mono") {
  const v = getComputedStyle(document.documentElement).getPropertyValue(`--font-${kind}`).trim();
  return v || (kind === "mono" ? "monospace" : "sans-serif");
}

export interface TextOpts {
  font?: "display" | "body" | "mono";
  weight?: number;
  /** Pixel size the text is drawn at (sharpness, not world size). */
  px?: number;
  color?: string;
  letterSpacing?: number;
  glow?: string;
  align?: "left" | "center";
}

/**
 * A texture with `text` drawn on it (multi-line with "\n"), plus its aspect ratio.
 * Redraws once the web fonts are ready so it uses the site's fonts.
 */
export function useTextTexture(text: string, opts: TextOpts = {}) {
  const { font = "display", weight = 800, px = 128, color = "#ededf7", letterSpacing = 0, glow, align = "center" } = opts;
  const [fontsReady, setFontsReady] = useState(false);
  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => alive && setFontsReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const result = useMemo(() => {
    const lines = text.split("\n");
    const c = document.createElement("canvas");
    const g = c.getContext("2d")!;
    const fontStr = `${weight} ${px}px ${family(font)}`;
    g.font = fontStr;
    if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${letterSpacing}px`;
    const pad = Math.ceil(px * (glow ? 0.5 : 0.15));
    const w = Math.ceil(Math.max(...lines.map((l) => g.measureText(l).width))) + pad * 2;
    const lh = Math.ceil(px * 1.12);
    const h = lh * lines.length + pad * 2;
    c.width = w;
    c.height = h;
    g.font = fontStr;
    if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${letterSpacing}px`;
    g.textBaseline = "middle";
    g.textAlign = align;
    g.fillStyle = color;
    if (glow) {
      g.shadowColor = glow;
      g.shadowBlur = px * 0.35;
    }
    lines.forEach((l, i) => g.fillText(l, align === "center" ? w / 2 : pad, pad + lh * i + lh / 2));
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    tex.minFilter = LinearFilter;
    tex.generateMipmaps = false;
    return { tex, aspect: w / h };
    // fontsReady is a deliberate dependency: redraw with the web fonts once they load.
  }, [text, font, weight, px, color, letterSpacing, glow, align, fontsReady]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => result.tex.dispose(), [result]);
  return result;
}

/** Shared soft round sprite and circle-mask textures. */
let dot: CanvasTexture | null = null;
export function dotTexture() {
  if (dot) return dot;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.3, "rgba(255,255,255,0.6)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  dot = new CanvasTexture(c);
  return dot;
}

let circle: CanvasTexture | null = null;
export function circleMask() {
  if (circle) return circle;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(64, 64, 62, 0, Math.PI * 2);
  g.fill();
  circle = new CanvasTexture(c);
  return circle;
}

let ring: CanvasTexture | null = null;
export function ringTexture() {
  if (ring) return ring;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  g.strokeStyle = "#fff";
  g.lineWidth = 5;
  g.shadowColor = "#fff";
  g.shadowBlur = 10;
  g.beginPath();
  g.arc(64, 64, 54, 0, Math.PI * 2);
  g.stroke();
  ring = new CanvasTexture(c);
  return ring;
}

/** Small seeded random generator (mulberry32): the same scene every visit, and pure renders. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Tint for photos, posters and pages: keeps their whites just under the bloom threshold so
 * they read as images, while the neon lines (full-brightness colours) still glow.
 */
export const PHOTO_TINT = "#c8c8d2";
