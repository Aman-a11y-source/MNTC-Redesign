"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { FINE_POINTER, prefersReducedMotion } from "../hooks/useMediaQuery";

interface MagneticProps {
  children: React.ReactNode;
  /** Max pull in px. Kept small so it feels alive, not slippery. */
  strength?: number;
  className?: string;
}

/**
 * Wraps a button/link so it leans gently toward the cursor on hover.
 * Inactive on touch devices and for users who prefer reduced motion.
 */
// e.g. "hidden lg:inline-flex": the caller's display must win over the default.
const HAS_DISPLAY = /(^|\s)(hidden|block|inline|inline-block|flex|inline-flex|grid|inline-grid)(\s|$)/;

export default function Magnetic({ children, strength = 6, className = "" }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia(FINE_POINTER).matches || prefersReducedMotion()) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      xTo(gsap.utils.clamp(-1, 1, dx) * strength);
      yTo(gsap.utils.clamp(-1, 1, dy) * strength);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      gsap.set(el, { x: 0, y: 0 });
    };
  }, [strength]);

  return (
    <span ref={ref} className={`${HAS_DISPLAY.test(className) ? "" : "inline-flex"} will-change-transform ${className}`}>
      {children}
    </span>
  );
}
