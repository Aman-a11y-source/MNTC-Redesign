"use client";

import { useEffect } from "react";
import { setWorld, world, type StationId } from "./store";

/**
 * Put on every page: tells the 3D world which station to fly to, passes page state
 * (filters, selected event…) and turns the page scroll into the station's progress.
 *
 * Pages can line the 3D scene up with their sections:
 *  - `data-p="0.4"` on an element: when its centre reaches the middle of the screen the
 *    station is at progress 0.4 (in between, progress is interpolated; without markers it
 *    follows the plain scroll fraction).
 *  - `data-dim` (or `data-dim="0.5"`): while the middle of the screen is inside the element,
 *    the 3D scene behind it is dimmed so the text reads cleanly.
 */
export default function Station({ id, params }: { id: StationId; params?: Record<string, unknown> }) {
  const json = JSON.stringify(params ?? {});

  useEffect(() => {
    setWorld({ station: id, params: JSON.parse(json) });
  }, [id, json]);

  useEffect(() => {
    const root = document.documentElement;
    const update = () => {
      const y = window.scrollY;
      const mid = window.innerHeight / 2;
      const max = root.scrollHeight - window.innerHeight;

      const markers = [...document.querySelectorAll<HTMLElement>("[data-p]")];
      if (markers.length === 0) {
        world.scroll = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      } else {
        const pts: [number, number][] = [[0, 0]];
        for (const m of markers) {
          const r = m.getBoundingClientRect();
          pts.push([r.top + y + r.height / 2 - mid, Number(m.dataset.p)]);
        }
        pts.sort((a, b) => a[0] - b[0]);
        const last = pts[pts.length - 1];
        if (max > last[0] && last[1] < 1) pts.push([max, 1]);
        let p = pts[pts.length - 1][1];
        for (let i = 1; i < pts.length; i++) {
          const [y1, p1] = pts[i];
          if (y <= y1) {
            const [y0, p0] = pts[i - 1];
            p = y1 > y0 ? p0 + ((p1 - p0) * Math.max(0, y - y0)) / (y1 - y0) : p1;
            break;
          }
        }
        world.scroll = Math.min(1, Math.max(0, p));
      }

      let dim = 0;
      for (const el of document.querySelectorAll<HTMLElement>("[data-dim]")) {
        const r = el.getBoundingClientRect();
        if (r.top < mid && r.bottom > mid) dim = Math.max(dim, Number(el.dataset.dim) || 1);
      }
      root.style.setProperty("--world-dim", String(dim));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    const ro = new ResizeObserver(update);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      ro.disconnect();
      root.style.setProperty("--world-dim", "0");
    };
  }, []);

  return null;
}
