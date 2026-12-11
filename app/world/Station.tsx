"use client";

import { useEffect } from "react";
import { setWorld, world, type StationId } from "./store";

/**
 * Put on every page: tells the 3D world which station to fly to, passes page state
 * (filters, selected event…) and tracks scroll progress through the page.
 */
export default function Station({ id, params }: { id: StationId; params?: Record<string, unknown> }) {
  const json = JSON.stringify(params ?? {});

  useEffect(() => {
    setWorld({ station: id, params: JSON.parse(json) });
  }, [id, json]);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      world.scroll = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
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
    };
  }, []);

  return null;
}
