"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { scrollVelocity } from "@/app/lib/motion";
import { prefersReducedMotion } from "@/app/hooks/useMediaQuery";

/**
 * Wraps big type so it leans and stretches with scroll speed, then springs back
 * (the "elastic type" seen on award-winning sites). Only runs while on screen.
 */
export default function VelocitySkew({
  children,
  className = "",
  strength = 1,
}: {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let visible = false;
    let skew = 0;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const tick = () => {
      const v = scrollVelocity();
      if (!visible && skew === 0) return;
      const goal = Math.max(-14, Math.min(14, v * 0.35 * strength));
      skew += (goal - skew) * 0.2;
      if (Math.abs(skew) < 0.01) skew = 0;
      el.style.transform = skew
        ? `skewY(${(-skew * 0.35).toFixed(3)}deg) scaleY(${(1 + Math.abs(skew) * 0.012).toFixed(4)})`
        : "";
    };
    gsap.ticker.add(tick);
    return () => {
      io.disconnect();
      gsap.ticker.remove(tick);
    };
  }, [strength]);

  return (
    <div ref={ref} className={className} style={{ transformOrigin: "50% 50%", willChange: "transform" }}>
      {children}
    </div>
  );
}
