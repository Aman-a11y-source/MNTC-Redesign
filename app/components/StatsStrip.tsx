"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { SiteStat } from "../lib/stats";
import { prefersReducedMotion } from "../hooks/useMediaQuery";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/** Four big numbers that count up once when scrolled into view. */
export default function StatsStrip({ stats }: { stats: SiteStat[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const nums = root.querySelectorAll<HTMLElement>("[data-count]");
    const ctx = gsap.context(() => {
      nums.forEach((el) => {
        const target = Number(el.dataset.count);
        const obj = { v: 0 };
        el.textContent = "0";
        gsap.to(obj, {
          v: target,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: { trigger: root, start: "top bottom-=10%", once: true },
          onUpdate: () => (el.textContent = String(Math.round(obj.v))),
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section aria-label="MNTC in numbers" className="container-site py-10 md:py-14">
      <div ref={ref} className="glass-panel grid grid-cols-2 lg:grid-cols-4 divide-white/5 lg:divide-x border border-white/5">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`flex flex-col items-center justify-center text-center gap-1 px-4 py-7 md:py-9 ${i < 2 ? "border-b lg:border-b-0 border-white/5" : ""} ${i % 2 === 0 ? "border-r lg:border-r-0 border-white/5" : ""}`}
          >
            <p className="font-space-grotesk font-black tracking-tight text-4xl sm:text-5xl lg:text-6xl tabular-nums">
              <span data-count={s.value} className={i % 2 ? "text-[#7C3AED]" : "text-[#00FFDF]"} suppressHydrationWarning>
                {s.value}
              </span>
              <span className="text-white/70">{s.suffix}</span>
            </p>
            <p className="text-sm sm:text-base uppercase tracking-[0.2em] text-gray-400">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
