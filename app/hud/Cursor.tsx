"use client";

/**
 * Crosshair cursor (mouse users only): a ring that eases after the pointer, grows over
 * anything clickable and shows a label: the 3D object's name, or a link's data-cursor text.
 */

import { useEffect, useRef } from "react";
import { useWorld } from "@/app/world/store";

export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const hover3d = useWorld((w) => w.hover);
  const htmlLabel = useRef<string | null>(null);
  const active = useRef(false);

  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("has-cursor");
    const p = { x: innerWidth / 2, y: innerHeight / 2 }, r = { ...p };
    let raf = 0;
    const move = (e: PointerEvent) => {
      root.current?.classList.add("is-live");
      p.x = e.clientX;
      p.y = e.clientY;
      const el = (e.target as Element).closest?.("a, button, [role=tab], input, label, summary, [data-cursor]");
      active.current = !!el;
      htmlLabel.current = el?.getAttribute("data-cursor") ?? null;
    };
    const tick = () => {
      r.x += (p.x - r.x) * 0.2;
      r.y += (p.y - r.y) * 0.2;
      if (ring.current) ring.current.style.transform = `translate(${r.x}px, ${r.y}px)`;
      if (dot.current) dot.current.style.transform = `translate(${p.x}px, ${p.y}px)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Label + state are applied in a small loop so HTML hovers don't re-render React.
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const text = hover3d ?? htmlLabel.current;
      if (label.current && label.current.textContent !== (text ?? "")) label.current.textContent = text ?? "";
      ring.current?.classList.toggle("is-active", active.current || !!hover3d);
      ring.current?.classList.toggle("has-label", !!text);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [hover3d]);

  return (
    <div ref={root} className="cursor" aria-hidden="true">
      <div ref={ring} className="cursor-ring">
        <span ref={label} className="cursor-label mono" />
      </div>
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
