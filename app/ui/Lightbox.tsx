"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";

/** Full-screen photo viewer: arrows / swipe to move, Esc or the backdrop to close. */
export default function Lightbox({ photos, index, onChange }: { photos: string[]; index: number | null; onChange: (i: number | null) => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const touch = useRef<number | null>(null);
  const open = index !== null;
  const go = useCallback((d: number) => index !== null && onChange((index + d + photos.length) % photos.length), [index, onChange, photos.length]);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    document.body.classList.add("lock");
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChange(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("lock");
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, go, onChange]);

  if (index === null) return null;
  return (
    <div
      className="fixed inset-0 z-[150] grid place-items-center bg-ink/90 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${photos.length}`}
      data-ui
      onClick={(e) => e.target === e.currentTarget && onChange(null)}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <div className="panel p-2 max-w-[92vw]">
        <Image src={photos[index]} alt={`Club photo ${index + 1}`} width={1600} height={1066} className="max-h-[78svh] w-auto object-contain" />
      </div>
      <div className="fixed bottom-6 inset-x-0 flex items-center justify-center gap-3">
        <button type="button" className="btn btn--sm" onClick={() => go(-1)} aria-label="Previous photo">←</button>
        <span className="mono text-xs tracking-[0.2em] text-[var(--muted)]">
          {String(index + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
        </span>
        <button type="button" className="btn btn--sm" onClick={() => go(1)} aria-label="Next photo">→</button>
      </div>
      <button ref={closeRef} type="button" className="btn btn--sm fixed top-5 right-5" onClick={() => onChange(null)}>
        Close ✕
      </button>
    </div>
  );
}
