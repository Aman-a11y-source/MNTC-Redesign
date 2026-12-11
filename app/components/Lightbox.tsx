"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

interface LightboxProps {
  images: string[];
  /** Index of the open image, or null when closed. */
  index: number | null;
  onChange: (index: number | null) => void;
  label?: string;
}

/** Full-screen photo viewer: arrows / Esc / swipe, scroll lock, focus returned on close. */
export default function Lightbox({ images, index, onChange, label = "Photo" }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<Element | null>(null);
  const touchX = useRef<number | null>(null);
  const open = index !== null;
  const n = images.length;

  const go = useCallback((d: number) => index !== null && onChange((index + d + n) % n), [index, n, onChange]);
  const close = useCallback(() => onChange(null), [onChange]);

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement;
    document.body.classList.add("dg-scroll-lock");
    closeRef.current?.focus();
    return () => {
      document.body.classList.remove("dg-scroll-lock");
      (returnFocus.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, go, close]);

  // Warm the neighbours so arrowing feels instant.
  useEffect(() => {
    if (index === null) return;
    [1, -1].forEach((d) => {
      const img = new window.Image();
      img.src = images[(index + d + n) % n];
    });
  }, [index, images, n]);

  if (!open || typeof document === "undefined") return null;

  const btn =
    "absolute z-10 grid place-items-center w-12 h-12 rounded-full bg-black/50 border border-white/15 text-white text-2xl hover:border-[#00FFDF] hover:text-[#00FFDF] transition-colors cursor-target";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${label} ${index + 1} of ${n}`}
      className="fixed inset-0 z-[10001] bg-[#05040a]/95 backdrop-blur-sm flex items-center justify-center animate-fadeIn"
      onClick={(e) => e.target === e.currentTarget && close()}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div className="relative w-[92vw] h-[78vh] max-w-6xl pointer-events-none">
        <Image key={images[index]} src={images[index]} alt={`${label} ${index + 1}`} fill sizes="92vw" className="object-contain animate-fadeIn" />
      </div>

      <button ref={closeRef} type="button" onClick={close} aria-label="Close" className={`${btn} top-4 right-4`}>
        &times;
      </button>
      {n > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className={`${btn} left-3 sm:left-6 top-1/2 -translate-y-1/2`}>
            &lsaquo;
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next photo" className={`${btn} right-3 sm:right-6 top-1/2 -translate-y-1/2`}>
            &rsaquo;
          </button>
        </>
      )}
      <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-sm tracking-[0.25em] text-gray-400 tabular-nums">
        {index + 1} / {n}
      </p>
    </div>,
    document.body
  );
}
