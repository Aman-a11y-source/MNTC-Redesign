"use client";

/**
 * The map (site navigation): the ∞ the world is built on, with every station on it.
 * Opens from the HUD button or the M key; Esc closes. Arrow keys move between stations.
 */

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { MAP_STATIONS, STATION_INFO } from "@/app/world/meta";
import { STATION_T } from "@/app/world/path";
import type { StationId } from "@/app/world/store";

const W = 1000, H = 420, A = 440;
const pt = (t: number) => {
  const s = Math.sin(t), c = Math.cos(t), d = 1 + s * s;
  return { x: W / 2 + (A * c) / d, y: H / 2 + (A * s * c) / d };
};
const CURVE = (() => {
  let d = "";
  for (let i = 0; i <= 240; i++) {
    const p = pt((i / 240) * Math.PI * 2);
    d += `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }
  return d + "Z";
})();

const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/mntc.nitd/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/maths-n-tech-club-nit-durgapur/" },
  { label: "Facebook", href: "https://www.facebook.com/mathsntechclub/" },
];

export default function WorldMap({ open, onClose, current }: { open: boolean; onClose: () => void; current: StationId | null }) {
  const pathname = usePathname();
  const first = useRef<HTMLAnchorElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);

  // Close when the route changes.
  useEffect(() => {
    onClose();
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    document.body.classList.add("lock");
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && root.current) {
        const items = [...root.current.querySelectorAll<HTMLElement>("a, button")];
        const i = items.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          items[items.length - 1].focus();
        } else if (!e.shiftKey && i === items.length - 1) {
          e.preventDefault();
          items[0].focus();
        }
      }
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const links = [...(root.current?.querySelectorAll<HTMLElement>(".map-node") ?? [])];
        const i = links.indexOf(document.activeElement as HTMLElement);
        const n = (i + (e.key === "ArrowRight" ? 1 : -1) + links.length) % links.length;
        links[n]?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("lock");
      window.removeEventListener("keydown", onKey);
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open, onClose]);

  const here = current === "closeup" ? "galaxy" : current;

  return (
    <div ref={root} className={`map ${open ? "is-open" : ""}`} role="dialog" aria-modal="true" aria-label="Menu" hidden={!open} data-ui>
      <button type="button" className="map-close mono" onClick={onClose}>
        Close <kbd>Esc</kbd>
      </button>
      <p className="kicker map-kicker">Menu</p>
      <div className="map-figure">
        <svg viewBox={`0 0 ${W} ${H}`} className="map-svg" aria-hidden="true">
          <defs>
            <linearGradient id="map-grad" x1="0" x2="1">
              <stop offset="0" stopColor="#7c3aed" />
              <stop offset="0.5" stopColor="#9ffff3" />
              <stop offset="1" stopColor="#00ffdf" />
            </linearGradient>
          </defs>
          <path d={CURVE} className="map-curve" />
        </svg>
        <nav aria-label="Main navigation">
          {MAP_STATIONS.map((id, i) => {
            const p = pt(STATION_T[id]);
            const info = STATION_INFO[id];
            return (
              <Link
                key={id}
                ref={i === 0 ? first : undefined}
                href={info.href}
                className={`map-node ${here === id ? "is-here" : ""}`}
                style={{ left: `${(p.x / W) * 100}%`, top: `${(p.y / H) * 100}%` }}
                aria-current={here === id ? "page" : undefined}
              >
                <span className="map-dot" aria-hidden="true" />
                <span className="map-label">
                  <span className="mono map-n">{String(i + 1).padStart(2, "0")}</span>
                  <span className="map-name">{info.name}</span>
                  <span className="map-blurb">{info.blurb}</span>
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
      <div className="map-foot mono">
        <span className="text-[var(--faint)]">Socials</span>
        {SOCIALS.map((s) => (
          <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" className="link">
            {s.label} ↗
          </a>
        ))}
        <a href="mailto:mntcnitd@gmail.com" className="link">
          mntcnitd@gmail.com
        </a>
      </div>
    </div>
  );
}
