"use client";

/**
 * "Constructing the universe": first-visit loader. Random coordinates resolve to (0, 0, 0)
 * while an ∞ draws itself with the loading progress. Ends when the 3D world has rendered its
 * first frame (or straight away in the 2D world); then the camera dives in from above.
 */

import { useEffect, useRef, useState } from "react";
import { setWorld, world } from "@/app/world/store";
import { BOOT_KEY } from "./boot";

const INF =
  "M150 50C150 22 118 6 96 22C78 35 72 50 75 50C78 50 72 65 54 78C32 94 0 78 0 50C0 22 32 6 54 22C72 35 78 50 75 50C72 50 78 65 96 78C118 94 150 78 150 50Z";
const MIN_MS = 2400;
const MAX_MS = 8000;

const coord = (v: number) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(2).padStart(6, "0");

export default function Loader() {
  const [show, setShow] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);
  const xyzRef = useRef<HTMLSpanElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("boot")) {
      setWorld({ booted: true });
      const id = requestAnimationFrame(() => setShow(false));
      return () => cancelAnimationFrame(id);
    }
    const start = performance.now();
    const len = pathRef.current?.getTotalLength() ?? 400;
    if (pathRef.current) pathRef.current.style.strokeDasharray = `${len}`;
    let p = 0;
    let raf = 0;
    let done = false;
    const seed = [Math.random() * 900 - 450, Math.random() * 300 - 150, Math.random() * 900 - 450];

    const finish = () => {
      if (done) return;
      done = true;
      try {
        sessionStorage.setItem(BOOT_KEY, "1");
      } catch {}
      setLeaving(true);
      window.setTimeout(() => {
        html.classList.remove("boot");
        setWorld({ booted: true });
      }, 350);
      window.setTimeout(() => setShow(false), 1300);
    };

    const tick = (now: number) => {
      const elapsed = now - start;
      const ready = (world.ready || !html.classList.contains("world")) && elapsed > MIN_MS;
      const goal = ready ? 1 : Math.min(0.92, elapsed / (MIN_MS * 1.4));
      p += (goal - p) * 0.08;
      if (ready && p > 0.995) p = 1;
      const k = 1 - p;
      if (pctRef.current) pctRef.current.textContent = String(Math.round(p * 100)).padStart(3, "0");
      if (xyzRef.current) xyzRef.current.textContent = `x ${coord(seed[0] * k)}   y ${coord(seed[1] * k)}   z ${coord(seed[2] * k)}`;
      if (pathRef.current) pathRef.current.style.strokeDashoffset = `${len * (1 - p)}`;
      if (p >= 1 || elapsed > MAX_MS) finish();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const skip = () => finish();
    window.addEventListener("keydown", skip);
    root.current?.addEventListener("click", skip);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", skip);
    };
  }, []);

  if (!show) return null;
  return (
    <div ref={root} className={`loader ${leaving ? "is-leaving" : ""}`} aria-hidden="true">
      <div className="loader-inner">
        <p className="kicker">Constructing the universe</p>
        <svg viewBox="-4 -4 158 108" className="loader-inf">
          <path d={INF} className="loader-inf-base" />
          <path ref={pathRef} d={INF} className="loader-inf-draw" />
        </svg>
        <p className="mono loader-xyz">
          <span ref={xyzRef}>x +000.00   y +000.00   z +000.00</span>
        </p>
      </div>
      <p className="mono loader-pct">
        <span ref={pctRef}>000</span>
        <small>%</small>
      </p>
      <p className="mono loader-skip">Click or press any key to skip</p>
    </div>
  );
}
