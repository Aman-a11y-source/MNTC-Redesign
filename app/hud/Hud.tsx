"use client";

/**
 * Corner HUD on every page: logo, current station, map button, live camera coordinates
 * and scroll progress. Also carries out navigation requests from the 3D world.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LOGO_PATH, LOGO_VIEWBOX } from "./logoPath";
import { STATION_INFO } from "@/app/world/meta";
import { useWorld, world } from "@/app/world/store";
import WorldMap from "./WorldMap";

const fmt = (v: number) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1).padStart(5, "0");

export default function Hud() {
  const router = useRouter();
  const station = useWorld((w) => w.station);
  const [open, setOpen] = useState(false);
  const xyz = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const info = station ? STATION_INFO[station] : null;

  useEffect(() => {
    const go = (e: Event) => router.push((e as CustomEvent<string>).detail);
    window.addEventListener("mntc:navigate", go);
    return () => window.removeEventListener("mntc:navigate", go);
  }, [router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t?.closest?.("input, textarea, select, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "m" || e.key === "M") setOpen((o) => !o);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Live readouts without re-rendering React every frame.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (xyz.current) xyz.current.textContent = `${fmt(world.cam.x)}  ${fmt(world.cam.y)}  ${fmt(world.cam.z)}`;
      if (bar.current) bar.current.style.transform = `scaleX(${world.scroll})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <header className="hud" data-ui>
        <Link href="/" className="hud-logo" aria-label="MNTC home">
          <svg viewBox={LOGO_VIEWBOX} aria-hidden="true">
            <path d={LOGO_PATH} />
          </svg>
        </Link>
        <div className="hud-station mono" aria-live="polite">
          {info && (
            <>
              <span className="hud-station-n" aria-hidden="true">
                ∞
              </span>
              <span>{info.name}</span>
            </>
          )}
        </div>
        <button type="button" className="hud-map-btn mono" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}>
          <span className="hud-map-inf" aria-hidden="true">∞</span> Menu <kbd>M</kbd>
        </button>
      </header>
      <div className="hud-foot mono" aria-hidden="true">
        <span className="hud-xyz">
          <em>CAM</em> <span ref={xyz} />
        </span>
        <span className="hud-progress">
          <span ref={bar} />
        </span>
      </div>
      <WorldMap open={open} onClose={() => setOpen(false)} current={station} />
    </>
  );
}
