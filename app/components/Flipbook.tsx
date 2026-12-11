"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import type { PageFlip } from "page-flip/dist/js/page-flip.module.js";
import "./Flipbook.css";
import { FLIPBOOK_GOTO } from "./flipbook-events";

interface FlipbookProps {
  /** e.g. "/anveshan/pages" – pages are page-001.webp … */
  basePath: string;
  pageCount: number;
  pageWidth: number;
  pageHeight: number;
  title: string;
  /** Table of contents; `page` is 1-based, as printed in the magazine. */
  toc?: { title: string; page: number }[];
}


const readPageParam = (count: number) => {
  const n = Number(new URLSearchParams(window.location.search).get("page"));
  return Number.isInteger(n) && n >= 1 && n <= count ? n - 1 : 0;
};

const writePageParam = (index: number) => {
  const url = new URL(window.location.href);
  if (index > 0) url.searchParams.set("page", String(index + 1));
  else url.searchParams.delete("page");
  window.history.replaceState(window.history.state, "", url);
};

/** How many pages around the current spread to keep loaded. */
const PRELOAD_BEHIND = 2;
const PRELOAD_AHEAD = 5;

const pageSrc = (base: string, i: number) => `${base}/page-${String(i + 1).padStart(3, "0")}.webp`;

/**
 * Realistic page-turning magazine viewer (StPageFlip, HTML mode).
 * - Drag a corner, click either half, use ←/→, the buttons, or a horizontal trackpad swipe.
 * - Two-page spread on wide screens, single page on narrow ones.
 * - Only pages near the current spread are downloaded.
 */
export default function Flipbook({ basePath, pageCount, pageWidth, pageHeight, title, toc }: FlipbookProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const outerRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<number | null>(null);
  const builtRef = useRef(false);
  const tocRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [tocOpen, setTocOpen] = useState(false);
  const flipRef = useRef<PageFlip | null>(null);
  const imgsRef = useRef<HTMLImageElement[]>([]);
  const visibleRef = useRef(false);
  const [page, setPage] = useState(0);
  const [portrait, setPortrait] = useState(false);
  const [ready, setReady] = useState(false);

  const loadAround = useCallback(
    (index: number) => {
      const from = Math.max(0, index - PRELOAD_BEHIND);
      const to = Math.min(pageCount - 1, index + PRELOAD_AHEAD);
      for (let i = from; i <= to; i++) {
        const img = imgsRef.current[i];
        if (img && !img.src) img.src = pageSrc(basePath, i);
      }
    },
    [basePath, pageCount]
  );

  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;
    let cancelled = false;
    let resizeObs: ResizeObserver | null = null;

    // StPageFlip owns (and on destroy removes) its host, so React never renders inside it.
    const host = document.createElement("div");
    host.className = "flipbook-host";
    outer.appendChild(host);

    const pages = Array.from({ length: pageCount }, (_, i) => {
      const el = document.createElement("div");
      el.className = "flipbook-page";
      if (i === 0 || i === pageCount - 1) el.dataset.density = "hard";
      const img = document.createElement("img");
      img.alt = `${title} – page ${i + 1}`;
      img.decoding = "async";
      img.draggable = false;
      img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
      el.appendChild(img);
      host.appendChild(el);
      return { el, img };
    });
    imgsRef.current = pages.map((p) => p.img);

    // First mount: open at ?page=N (shared link). Rebuilds (fullscreen) keep the current page.
    const fromLink = !builtRef.current;
    const start = fromLink ? readPageParam(pageCount) : (pageRef.current ?? 0);
    pageRef.current = start;
    loadAround(start);

    import("page-flip/dist/js/page-flip.module.js").then(({ PageFlip }) => {
      if (cancelled) return;
      // Fit the whole book on screen: leave room for the header, title and controls.
      const maxH = Math.round(
        fullscreen ? Math.max(340, window.innerHeight - 120) : Math.min(880, Math.max(340, window.innerHeight - 260))
      );
      const maxW = Math.round((maxH * pageWidth) / pageHeight);
      const flip = new PageFlip(host, {
        width: pageWidth / 2,
        height: pageHeight / 2,
        size: "stretch",
        minWidth: 240,
        maxWidth: maxW,
        minHeight: 340,
        maxHeight: maxH,
        showCover: true,
        usePortrait: true,
        mobileScrollSupport: true,
        maxShadowOpacity: 0.45,
        flippingTime: 850,
        showPageCorners: true,
        drawShadow: true,
        startPage: start,
      });
      // A closed book (front or back cover) shows one page in a two-page frame:
      // slide it half a page so it sits in the middle instead of leaving half the stage empty.
      const centre = (index: number) => {
        let x = 0;
        if (flip.getOrientation() === "landscape") {
          const half = flip.getBoundsRect().pageWidth / 2;
          if (index === 0) x = -half;
          else if (pageCount % 2 === 0 && index >= pageCount - 1) x = half;
        }
        host.style.transform = `translateX(${x}px)`;
      };
      // Measure only after the book is laid out: reading the bounds earlier caches a minimum-size book.
      flip.on("init", () => centre(flip.getCurrentPageIndex()));
      flip.on("changeOrientation", () => centre(flip.getCurrentPageIndex()));
      flip.loadFromHTML(pages.map((p) => p.el));

      // StPageFlip measures at start-up while its container is still at min-height, then grows the
      // container, and otherwise re-measures only on window resize, so the book stayed at its
      // minimum size. Re-measure whenever the container's size changes (settles after one pass).
      let lastSize = "";
      resizeObs = new ResizeObserver(([entry]) => {
        const size = `${Math.round(entry.contentRect.width)}x${Math.round(entry.contentRect.height)}`;
        if (size === lastSize) return;
        lastSize = size;
        flip.getUI().update();
        centre(flip.getCurrentPageIndex());
      });
      resizeObs.observe(outer);
      flip.on("flip", (e) => {
        pageRef.current = e.data;
        centre(e.data);
        setPage(e.data);
        loadAround(e.data);
        writePageParam(e.data);
      });
      flip.on("changeOrientation", (e) => setPortrait(e.data === "portrait"));
      setPortrait(flip.getOrientation() === "portrait");
      flipRef.current = flip;
      builtRef.current = true;
      setPage(flip.getCurrentPageIndex());
      setReady(true);
      if (fromLink && start > 0) {
        // The intro loader locks scrolling on a first visit, so wait for it.
        const reveal = () => outer.scrollIntoView({ behavior: "smooth", block: "center" });
        if (document.documentElement.classList.contains("intro-playing"))
          window.addEventListener("mntc:intro-done", () => window.setTimeout(reveal, 400), { once: true });
        else reveal();
      }
    });

    return () => {
      cancelled = true;
      resizeObs?.disconnect();
      if (flipRef.current) flipRef.current.destroy();
      else host.remove();
      flipRef.current = null;
    };
  }, [pageCount, pageWidth, pageHeight, title, loadAround, fullscreen]);

  // Fullscreen state + "go to page" requests from elsewhere on the page (TOC, teaser cards).
  useEffect(() => {
    const onFs = () => setFullscreen(document.fullscreenElement === rootRef.current);
    const onGoto = (e: Event) => {
      const n = Number((e as CustomEvent).detail);
      if (!Number.isInteger(n) || n < 1 || n > pageCount) return;
      rootRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      loadAround(n - 1);
      flipRef.current?.flip(n - 1);
    };
    document.addEventListener("fullscreenchange", onFs);
    window.addEventListener(FLIPBOOK_GOTO, onGoto);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      window.removeEventListener(FLIPBOOK_GOTO, onGoto);
    };
  }, [pageCount, loadAround]);

  // Contents list: keep it on screen, close on Escape / outside click.
  useEffect(() => {
    if (!tocOpen) return;
    const list = tocRef.current?.querySelector("ol");
    const current = list?.querySelector<HTMLElement>(".is-current");
    if (list && current) {
      const l = list.getBoundingClientRect();
      const c = current.getBoundingClientRect();
      list.scrollTop += c.top - l.top - list.clientHeight / 2 + c.height / 2;
    }
    if (list && !document.fullscreenElement) {
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 80;
      const overflow = list.getBoundingClientRect().top - (header + 12);
      if (overflow < 0) window.scrollBy({ top: overflow, behavior: "smooth" });
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setTocOpen(false);
    const onDown = (e: PointerEvent) => !tocRef.current?.contains(e.target as Node) && setTocOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [tocOpen]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else rootRef.current?.requestFullscreen?.().catch(() => {});
  };

  const goTo = (n: number) => {
    setTocOpen(false);
    loadAround(n - 1);
    flipRef.current?.flip(n - 1);
  };

  // Keyboard + horizontal-swipe turning while the book is on screen.
  useEffect(() => {
    const outer = outerRef.current;
    if (!outer) return;
    const io = new IntersectionObserver(([e]) => (visibleRef.current = e.intersectionRatio > 0.4), {
      threshold: [0, 0.4, 1],
    });
    io.observe(outer);

    const onKey = (e: KeyboardEvent) => {
      if (!visibleRef.current || !flipRef.current) return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === "ArrowRight") flipRef.current.flipNext();
      else if (e.key === "ArrowLeft") flipRef.current.flipPrev();
    };

    // Only horizontal gestures turn pages, so vertical page scrolling is never trapped.
    let lastWheel = 0;
    const onWheel = (e: WheelEvent) => {
      if (!flipRef.current || Math.abs(e.deltaX) < 30 || Math.abs(e.deltaX) < Math.abs(e.deltaY) * 1.5) return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheel < 700) return;
      lastWheel = now;
      if (e.deltaX > 0) flipRef.current.flipNext();
      else flipRef.current.flipPrev();
    };

    document.addEventListener("keydown", onKey);
    outer.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      io.disconnect();
      document.removeEventListener("keydown", onKey);
      outer.removeEventListener("wheel", onWheel);
    };
  }, []);

  // In spread mode the cover stands alone, then pages come in pairs (1-2, 3-4, …).
  const spreadEnd = portrait || page === 0 || page >= pageCount - 1 ? page : Math.min(page + 1, pageCount - 1);
  const label = spreadEnd === page ? `${page + 1}` : `${page + 1}–${spreadEnd + 1}`;
  const atStart = page === 0;
  const atEnd = spreadEnd >= pageCount - 1;

  return (
    <div ref={rootRef} className={`flipbook${fullscreen ? " is-fullscreen" : ""}`}>
      <div className="flipbook-stage">
        {!ready && <div className="flipbook-skeleton" aria-hidden="true" />}
        <div
          ref={outerRef}
          className="flipbook-outer"
          role="region"
          aria-roledescription="flipbook"
          aria-label={`${title}. Use the arrow keys or the buttons below to turn pages.`}
        />
      </div>

      <div className="flipbook-controls">
        <button
          type="button"
          className="flipbook-btn cursor-target"
          onClick={() => flipRef.current?.flipPrev()}
          disabled={!ready || atStart}
          aria-label="Previous page"
        >
          &larr;
        </button>
        <span className="flipbook-count" aria-live="polite">
          Page {label} <span className="text-gray-400">/ {pageCount}</span>
        </span>
        <button
          type="button"
          className="flipbook-btn cursor-target"
          onClick={() => flipRef.current?.flipNext()}
          disabled={!ready || atEnd}
          aria-label="Next page"
        >
          &rarr;
        </button>

        {toc && toc.length > 0 && (
          <div className="relative" ref={tocRef}>
            <button
              type="button"
              className="flipbook-tool cursor-target"
              aria-expanded={tocOpen}
              aria-controls="flipbook-toc"
              onClick={() => setTocOpen((o) => !o)}
              disabled={!ready}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
              Contents
            </button>
            {tocOpen && (
              <ol id="flipbook-toc" className="flipbook-toc">
                {toc.map((t) => {
                  const current = page + 1 >= t.page && toc.every((o) => o.page <= t.page || o.page > page + 1);
                  return (
                    <li key={t.page + t.title}>
                      <button type="button" onClick={() => goTo(t.page)} className={`cursor-target${current ? " is-current" : ""}`}>
                        <span>{t.title}</span>
                        <span className="tabular-nums">{t.page}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        )}

        <button
          type="button"
          className="flipbook-tool cursor-target"
          onClick={toggleFullscreen}
          aria-pressed={fullscreen}
          disabled={!ready}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            {fullscreen ? <path d="M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6" /> : <path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6" />}
          </svg>
          {fullscreen ? "Exit" : "Fullscreen"}
        </button>
      </div>
      <p className="flipbook-hint">
        <span className="hidden [@media(hover:hover)]:inline">Drag a corner, click a page or use ← → keys</span>
        <span className="[@media(hover:hover)]:hidden">Swipe or tap the page edges to turn</span>
      </p>
    </div>
  );
}
