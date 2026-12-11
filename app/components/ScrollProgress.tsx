"use client";

import { useEffect, useRef } from "react";

/** Thin cyan reading-progress bar pinned under the header. */
export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      bar.style.transform = `scaleX(${p})`;
      bar.style.opacity = p > 0.002 ? "1" : "0";
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const ro = new ResizeObserver(onScroll);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed left-0 right-0 z-[1012] h-[2px] pointer-events-none"
      style={{ top: "var(--header-h)" }}
    >
      <div
        ref={barRef}
        className="h-full origin-left bg-gradient-to-r from-[#7C3AED] to-[#00FFDF] shadow-[0_0_10px_rgba(0,255,223,0.6)] transition-opacity duration-300"
        style={{ transform: "scaleX(0)", opacity: 0 }}
      />
    </div>
  );
}
