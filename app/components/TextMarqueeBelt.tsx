"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { scrollVelocity } from "../lib/motion";
import { prefersReducedMotion } from "../hooks/useMediaQuery";

/**
 * TextMarqueeBelt
 * Single-line horizontal marquee divider belt between page sections.
 * Scrolling speeds it up, scrolling up reverses it, and the letters lean with the speed.
 */

interface Props {
  phrase?: string;
  /** Seconds for one loop at rest. */
  dur?: number;
  dir?: 1 | -1;
  color?: string;
  opacity?: number;
  size?: string;
}

const DEFAULT_PHRASE = "MATHS N TECH CLUB • INTEGRATE THE FUTURE • INNOVATION • BEYOND INFINITY • LOGIC • CODE • RESEARCH • DESIGN • FINANCE • ";

export default function TextMarqueeBelt({
  phrase = DEFAULT_PHRASE,
  dur = 32,
  dir = 1,
  color = "#ffffff",
  opacity = 0.045,
  size = "1.8rem",
}: Props) {
  const beltRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const belt = beltRef.current;
    const track = trackRef.current;
    if (!belt || !track || prefersReducedMotion()) return;

    let half = track.scrollWidth / 2;
    let x = dir === 1 ? 0 : -half;
    let heading = 1; // flips when the visitor scrolls up
    let skew = 0;
    let visible = false;

    const ro = new ResizeObserver(() => (half = track.scrollWidth / 2));
    ro.observe(track);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" });
    io.observe(belt);

    const tick = (_t: number, dtMs: number) => {
      const v = scrollVelocity();
      if (!visible || !half) return;
      if (Math.abs(v) > 1.5) heading = v > 0 ? 1 : -1;
      const base = half / (dur * 1000); // px per ms at rest
      const boost = 1 + Math.min(Math.abs(v) * 0.35, 9);
      x -= dir * heading * base * boost * dtMs;
      if (x <= -half) x += half;
      else if (x > 0) x -= half;
      skew += (Math.max(-12, Math.min(12, v * 0.5)) - skew) * 0.15;
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0) skewX(${(-skew).toFixed(2)}deg)`;
    };
    gsap.ticker.add(tick);
    return () => {
      ro.disconnect();
      io.disconnect();
      gsap.ticker.remove(tick);
    };
  }, [dir, dur]);

  return (
    <div
      ref={beltRef}
      className="w-full relative overflow-hidden py-2 my-2 sm:py-3 sm:my-5 border-t border-b border-white/[0.03] bg-[#0c0b15]/40 select-none pointer-events-none"
      aria-hidden="true"
    >
      <div
        ref={trackRef}
        className="flex whitespace-nowrap will-change-transform"
        style={{
          fontSize: size,
          fontFamily: "var(--font-sg), system-ui, sans-serif",
          fontWeight: 800,
          letterSpacing: "0.05em",
          textTransform: "uppercase",
          color,
          opacity,
          lineHeight: 1,
        }}
      >
        <span>{phrase.repeat(8)}</span>
      </div>
    </div>
  );
}
