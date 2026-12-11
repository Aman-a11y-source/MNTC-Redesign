"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { decode } from "./decode";
import { prefersReducedMotion } from "@/app/hooks/useMediaQuery";

const SELECTOR = ".section-title, .page-title";

/**
 * Section titles decode from maths symbols the first time they scroll into view,
 * and re-scramble quickly on hover. Runs again after every page change.
 */
export default function DecodeTitles() {
  const pathname = usePathname();

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting || seen.has(e.target)) continue;
          seen.add(e.target);
          io.unobserve(e.target);
          decode(e.target as HTMLElement, { duration: 900 });
        }
      },
      { rootMargin: "0px 0px -12% 0px" }
    );
    const onHover = (e: Event) => decode(e.currentTarget as HTMLElement, { duration: 450 });

    // Wait a frame so the new page's DOM is in place.
    const els: HTMLElement[] = [];
    const raf = requestAnimationFrame(() => {
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        els.push(el);
        io.observe(el);
        el.addEventListener("mouseenter", onHover);
      });
    });
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      els.forEach((el) => el.removeEventListener("mouseenter", onHover));
    };
  }, [pathname]);

  return null;
}
