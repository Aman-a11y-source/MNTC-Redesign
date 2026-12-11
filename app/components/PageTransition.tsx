"use client";

/**
 * PageTransition: one of three maths-themed transitions, picked at random on every navigation
 * (never the same one twice in a row):
 *
 *  - shatter : the screen assembles from Voronoi cells, then they fall away under gravity.
 *  - rain    : columns of π digits pour down to cover the page, then drain off the bottom.
 *  - infinity: an ∞-shaped portal closes to a point, then opens wide onto the new page.
 *
 * Sequence: TransitionLink fires "pt:close" → cover animation (CLOSE_MS) → the "I MNTC I" mark
 * plays while the next route loads → the pathname changes → reveal animation (OPEN_MS).
 * Everything is drawn on one full-screen 2D canvas.
 */

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CLOSE_MS, OPEN_MS } from "./TransitionLink";

const BG = "#08070d";
const CYAN = "0, 255, 223";
const PURPLE = "124, 58, 237";
const PI_DIGITS =
  "3141592653589793238462643383279502884197169399375105820974944592307816406286208998628034825342117067982148086513282306647093844609550582231725359408128481117450284102701938521105559644622948954930381964428810975665933446128475648233786783165271201909145648566923460348610454326648213393607260249141273";

const ease = {
  outCubic: (t: number) => 1 - (1 - t) ** 3,
  inCubic: (t: number) => t * t * t,
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  inQuad: (t: number) => t * t,
};
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

interface Variant {
  init(w: number, h: number): void;
  /** Draw the cover at progress t (0 = page visible, 1 = fully covered). */
  close(c: CanvasRenderingContext2D, t: number, w: number, h: number): void;
  /** Draw the reveal at progress t (0 = fully covered, 1 = page visible). */
  open(c: CanvasRenderingContext2D, t: number, w: number, h: number): void;
}

// ───────────────────────── Voronoi shatter ─────────────────────────

type Pt = [number, number];
interface Cell { poly: Pt[]; cx: number; cy: number; dx: number; dy: number; rot: number; delay: number; fall: number; tone: string }

function clipHalfPlane(poly: Pt[], m: Pt, n: Pt): Pt[] {
  // Keep points p with (p - m)·n <= 0.
  const out: Pt[] = [];
  const side = (p: Pt) => (p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const sa = side(a), sb = side(b);
    if (sa <= 0) out.push(a);
    if ((sa < 0 && sb > 0) || (sa > 0 && sb < 0)) {
      const k = sa / (sa - sb);
      out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    }
  }
  return out;
}

function shatter(): Variant {
  let cells: Cell[] = [];
  const path = (c: CanvasRenderingContext2D, cell: Cell) => {
    c.beginPath();
    cell.poly.forEach(([x, y], i) => (i ? c.lineTo(x - cell.cx, y - cell.cy) : c.moveTo(x - cell.cx, y - cell.cy)));
    c.closePath();
  };
  const drawCell = (c: CanvasRenderingContext2D, cell: Cell, x: number, y: number, rot: number, scale: number, edge: number) => {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(scale, scale);
    path(c, cell);
    c.fillStyle = BG;
    c.fill();
    c.lineWidth = 1.5;
    c.strokeStyle = BG; // hides hairline seams between neighbouring cells
    c.stroke();
    if (edge > 0.01) {
      c.lineWidth = 1.2;
      c.strokeStyle = `rgba(${cell.tone}, ${edge})`;
      c.stroke();
    }
    c.restore();
  };
  return {
    init(w, h) {
      const cols = w < 700 ? 4 : 7, rows = w < 700 ? 6 : 4;
      const seeds: Pt[] = [];
      for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++)
          seeds.push([((i + 0.15 + Math.random() * 0.7) / cols) * w, ((j + 0.15 + Math.random() * 0.7) / rows) * h]);
      const pad = 2;
      cells = seeds.map((s, i) => {
        let poly: Pt[] = [[-pad, -pad], [w + pad, -pad], [w + pad, h + pad], [-pad, h + pad]];
        seeds.forEach((o, j) => {
          if (i !== j) poly = clipHalfPlane(poly, [(s[0] + o[0]) / 2, (s[1] + o[1]) / 2], [o[0] - s[0], o[1] - s[1]]);
        });
        const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length;
        const cy = poly.reduce((a, p) => a + p[1], 0) / poly.length;
        const ang = Math.atan2(cy - h / 2, cx - w / 2) + (Math.random() - 0.5);
        const dist = Math.max(w, h) * (0.7 + Math.random() * 0.5);
        const fromCentre = Math.hypot(cx - w / 2, cy - h / 2) / Math.hypot(w / 2, h / 2);
        return {
          poly, cx, cy,
          dx: Math.cos(ang) * dist, dy: Math.sin(ang) * dist,
          rot: (Math.random() - 0.5) * 2.4,
          delay: Math.random() * 0.35,
          fall: fromCentre * 0.35 + Math.random() * 0.15,
          tone: Math.random() < 0.5 ? CYAN : PURPLE,
        };
      });
    },
    close(c, t) {
      for (const cell of cells) {
        const e = ease.outCubic(clamp01((t - cell.delay) / 0.65));
        if (e <= 0) continue;
        drawCell(c, cell, cell.cx + cell.dx * (1 - e), cell.cy + cell.dy * (1 - e), cell.rot * (1 - e), 1, 0.9 * (1 - e) + 0.15);
      }
    },
    open(c, t, _w, h) {
      for (const cell of cells) {
        const k = clamp01((t - cell.fall) / 0.5);
        const e = ease.inQuad(k);
        drawCell(c, cell, cell.cx + cell.dx * 0.12 * e, cell.cy + e * h * 1.2, cell.rot * e, 1 - 0.25 * e, k > 0 ? 0.25 + 0.6 * Math.sin(k * Math.PI) : 0.15);
      }
    },
  };
}

// ───────────────────────── π digit rain ─────────────────────────

function rain(): Variant {
  let cols: { x: number; delay: number; speed: number; offset: number; tone: string }[] = [];
  const COL = 26, TRAIL = 9;
  const digits = (c: CanvasRenderingContext2D, col: (typeof cols)[number], edgeY: number, dir: 1 | -1) => {
    for (let k = 0; k < TRAIL; k++) {
      const y = edgeY - dir * k * 22;
      const a = (1 - k / TRAIL) ** 1.6;
      c.fillStyle = k === 0 ? `rgba(220, 255, 250, ${a})` : `rgba(${col.tone}, ${a * 0.85})`;
      c.fillText(PI_DIGITS[(col.offset + k + Math.floor(edgeY / 22)) % PI_DIGITS.length], col.x + COL / 2, y);
    }
  };
  return {
    init(w) {
      cols = Array.from({ length: Math.ceil(w / COL) }, (_, i) => ({
        x: i * COL,
        delay: Math.random() * 0.3,
        speed: 0.55 + Math.random() * 0.15,
        offset: Math.floor(Math.random() * PI_DIGITS.length),
        tone: Math.random() < 0.75 ? CYAN : PURPLE,
      }));
    },
    close(c, t, _w, h) {
      c.font = "700 16px ui-monospace, monospace";
      c.textAlign = "center";
      for (const col of cols) {
        const e = ease.inOutCubic(clamp01((t - col.delay) / col.speed));
        const y = e * (h + TRAIL * 22);
        c.fillStyle = BG;
        c.fillRect(col.x - 0.5, 0, COL + 1, y);
        if (e > 0 && e < 1) digits(c, col, y, 1);
      }
    },
    open(c, t, _w, h) {
      c.font = "700 16px ui-monospace, monospace";
      c.textAlign = "center";
      for (const col of cols) {
        const e = ease.inCubic(clamp01((t - col.delay * 0.8) / col.speed));
        const y = e * (h + TRAIL * 22);
        c.fillStyle = BG;
        c.fillRect(col.x - 0.5, y, COL + 1, h - y + 1);
        if (e > 0 && e < 1) digits(c, col, y, -1);
      }
    },
  };
}

// ───────────────────────── ∞ portal ─────────────────────────

function infinity(): Variant {
  let aMax = 0;
  const lemniscate = (c: CanvasRenderingContext2D, cx: number, cy: number, a: number) => {
    c.beginPath();
    for (let i = 0; i <= 160; i++) {
      const t = (i / 160) * Math.PI * 2;
      const d = 1 + Math.sin(t) ** 2;
      const x = cx + (a * Math.cos(t)) / d;
      const y = cy + (a * Math.sin(t) * Math.cos(t)) / d;
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
    c.closePath();
  };
  // Portal of size `a` (0 = closed): as it grows, the right lobe drifts onto the screen centre.
  const portal = (c: CanvasRenderingContext2D, k: number, w: number, h: number) => {
    const a = aMax * k * k + 2;
    const cx = w / 2 - a * 0.62 * ease.inOutCubic(clamp01(k * 1.3));
    const cy = h / 2;
    c.fillStyle = BG;
    c.fillRect(0, 0, w, h);
    c.save();
    c.globalCompositeOperation = "destination-out";
    lemniscate(c, cx, cy, a);
    c.fill();
    c.restore();
    if (k > 0.001 && k < 0.999) {
      const g = c.createLinearGradient(cx - a, cy, cx + a, cy);
      g.addColorStop(0, `rgba(${PURPLE}, 0.95)`);
      g.addColorStop(0.5, "rgba(159, 255, 243, 1)");
      g.addColorStop(1, `rgba(${CYAN}, 0.95)`);
      c.save();
      c.shadowColor = `rgba(${CYAN}, 0.8)`;
      c.shadowBlur = 24;
      c.lineWidth = 3;
      c.strokeStyle = g;
      lemniscate(c, cx, cy, a);
      c.stroke();
      c.restore();
    }
  };
  return {
    init(w, h) {
      aMax = Math.max(w, h) * 2.6;
    },
    close(c, t, w, h) {
      portal(c, 1 - ease.inOutCubic(t), w, h);
    },
    open(c, t, w, h) {
      portal(c, ease.inOutCubic(t), w, h);
    },
  };
}

// ───────────────────────── component ─────────────────────────

const VARIANTS = { shatter, rain, infinity };
type VariantName = keyof typeof VARIANTS;
let lastVariant: VariantName | null = null;

function pickVariant(): VariantName {
  const names = (Object.keys(VARIANTS) as VariantName[]).filter((n) => n !== lastVariant);
  lastVariant = names[Math.floor(Math.random() * names.length)];
  return lastVariant;
}

type Phase = "idle" | "closing" | "closed" | "opening";

export default function PageTransition() {
  const pathname = usePathname();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const firstRender = useRef(true);
  const phase = useRef<Phase>("idle");
  const variant = useRef<Variant | null>(null);
  const size = useRef({ w: 0, h: 0, dpr: 1 });
  const raf = useRef(0);
  const [closed, setClosed] = useState(false);
  const [active, setActive] = useState(false);

  const animate = (mode: "close" | "open", duration: number, done: () => void) => {
    const canvas = canvasRef.current;
    const c = canvas?.getContext("2d");
    if (!canvas || !c || !variant.current) return done();
    const { w, h, dpr } = size.current;
    const start = performance.now();
    cancelAnimationFrame(raf.current);
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h);
      variant.current![mode](c, t, w, h);
      if (t < 1) raf.current = requestAnimationFrame(frame);
      else done();
    };
    raf.current = requestAnimationFrame(frame);
  };

  useEffect(() => {
    const onClose = () => {
      const canvas = canvasRef.current;
      if (!canvas || phase.current !== "idle") return;
      const w = window.innerWidth, h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      size.current = { w, h, dpr };
      const name = pickVariant();
      canvas.dataset.variant = name;
      variant.current = VARIANTS[name]();
      variant.current.init(w, h);
      phase.current = "closing";
      setActive(true);
      animate("close", CLOSE_MS, () => {
        // Leave a solid cover behind the mark until the next page arrives.
        const c = canvas.getContext("2d")!;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.fillStyle = BG;
        c.fillRect(0, 0, w, h);
        phase.current = "closed";
        setClosed(true);
      });
    };
    window.addEventListener("pt:close", onClose);
    return () => {
      window.removeEventListener("pt:close", onClose);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (phase.current !== "closed" && phase.current !== "closing") return;
    const id = requestAnimationFrame(() => {
      phase.current = "opening";
      setClosed(false);
      animate("open", OPEN_MS, () => {
        const canvas = canvasRef.current;
        canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
        phase.current = "idle";
        setActive(false);
      });
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return (
    <div
      className="page-transition"
      aria-hidden="true"
      style={{ position: "fixed", inset: 0, zIndex: 9999, pointerEvents: active ? "all" : "none", visibility: active ? "visible" : "hidden" }}
    >
      <style>{`
        .pt-logo-wrapper { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; }
        .pt-logo-inner { position: relative; display: flex; align-items: center; justify-content: center; width: 260px; height: 80px; }
        .pt-bar { font-family: var(--font-sg), system-ui, sans-serif; font-weight: 900; font-size: 3.2rem; color: #00FFDF; position: absolute; line-height: 1; will-change: transform; }
        .pt-bar-left { animation: bar-left-anim 0.95s cubic-bezier(0.76, 0, 0.24, 1) forwards; }
        .pt-bar-right { animation: bar-right-anim 0.95s cubic-bezier(0.76, 0, 0.24, 1) forwards; }
        .pt-text {
          font-family: var(--font-sg), system-ui, sans-serif; font-weight: 900; font-size: 3rem; color: #fff; line-height: 1;
          letter-spacing: 0.05em; text-align: center; white-space: nowrap; overflow: hidden; width: 0; opacity: 0;
          animation: text-reveal-anim 0.95s cubic-bezier(0.76, 0, 0.24, 1) forwards; text-shadow: 0 0 15px rgba(0, 255, 223, 0.35);
        }
        @keyframes bar-left-anim { 0% { transform: translateX(-120px); opacity: 0; } 20% { transform: translateX(0); opacity: 1; } 30% { transform: translateX(0); } 70%, 100% { transform: translateX(-95px); opacity: 1; } }
        @keyframes bar-right-anim { 0% { transform: translateX(120px); opacity: 0; } 20% { transform: translateX(0); opacity: 1; } 30% { transform: translateX(0); } 70%, 100% { transform: translateX(95px); opacity: 1; } }
        @keyframes text-reveal-anim { 0%, 30% { width: 0; opacity: 0; } 70%, 100% { width: 170px; opacity: 1; } }
      `}</style>

      <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />

      {closed && (
        <div className="pt-logo-wrapper">
          <div className="pt-logo-inner">
            <span className="pt-bar pt-bar-left">I</span>
            <span className="pt-text">MNTC</span>
            <span className="pt-bar pt-bar-right">I</span>
          </div>
        </div>
      )}
    </div>
  );
}
