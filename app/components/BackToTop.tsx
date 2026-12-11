"use client";

import { useSyncExternalStore } from "react";
import { prefersReducedMotion } from "../hooks/useMediaQuery";

const subscribe = (cb: () => void) => {
  window.addEventListener("scroll", cb, { passive: true });
  window.addEventListener("resize", cb);
  return () => {
    window.removeEventListener("scroll", cb);
    window.removeEventListener("resize", cb);
  };
};
// Visible once the visitor is 1.5 screens down.
const getShown = () => window.scrollY > window.innerHeight * 1.5;

export default function BackToTop() {
  const shown = useSyncExternalStore(subscribe, getShown, () => false);

  return (
    <button
      type="button"
      aria-label="Back to top"
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown}
      onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" })}
      className={`fixed bottom-5 right-5 sm:bottom-8 sm:right-8 z-[1011] grid place-items-center w-12 h-12 rounded-full border border-[#00FFDF]/40 bg-[#0e0d19]/85 backdrop-blur-md text-[#00FFDF] shadow-[0_0_20px_rgba(0,255,223,0.15)] hover:bg-[#00FFDF] hover:text-[#07060b] transition-all duration-300 cursor-target ${
        shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
