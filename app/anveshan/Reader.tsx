"use client";

/**
 * The Library: Anveshan as a book. The same spread state drives the 3D book (via station
 * params) and the 2D reader, and is kept in the URL as ?page= so a page can be linked.
 * Turn pages with the buttons, ← / → keys, clicking the book's page edges, or the contents.
 */

import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef } from "react";
import Station from "@/app/world/Station";
import Reveal from "@/app/ui/Reveal";
import { ANVESHAN_EDITION, ANVESHAN_PDF, TEASERS, TOC } from "./contents";
import { MAX_SPREAD, PAGE_COUNT, PAGE_H, PAGE_W, clampSpread, pageUrl, pagesOf, spreadOf } from "./book";

export default function Reader() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const page = Number(search.get("page")) || 1;
  const spread = spreadOf(page);
  const pages = pagesOf(spread);
  const bookRef = useRef<HTMLDivElement>(null);
  const pdfName = ANVESHAN_PDF.split("/").pop();

  const goSpread = useCallback(
    (s: number, scroll = false) => {
      const next = clampSpread(s);
      const p = new URLSearchParams(search.toString());
      if (next === 0) p.delete("page");
      else p.set("page", String(pagesOf(next)[0]));
      const q = p.toString();
      router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
      if (scroll) bookRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    [router, pathname, search]
  );

  useEffect(() => {
    const onBook = (e: Event) => goSpread(spread + (e as CustomEvent<number>).detail);
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input, textarea, select") || document.body.classList.contains("lock")) return;
      if (e.key === "ArrowRight") goSpread(spread + 1);
      if (e.key === "ArrowLeft") goSpread(spread - 1);
    };
    window.addEventListener("mntc:book", onBook);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mntc:book", onBook);
      window.removeEventListener("keydown", onKey);
    };
  }, [spread, goSpread]);

  const label = spread === 0 ? "Cover" : `Pages ${pages.join("–")} of ${PAGE_COUNT}`;
  const chapter = [...TOC].reverse().find((t) => t.page <= Math.max(...pages))?.title;

  return (
    <>
      <Station id="library" params={{ spread }} />

      <section className="wrap pt-[calc(var(--hud-h)+3.5rem)] enter">
        <p className="kicker">Station 02 · The Library</p>
        <h1 className="display-xl mt-6">
          Anve<span className="holo">shan</span>
        </h1>
        <p className="lede mt-8 max-w-2xl">
          Edition {ANVESHAN_EDITION} of our tech magazine. A reprieve from the monotonous: technical articles that blow your mind, innovations by your contemporaries, and
          puzzles that need your analytical skills at their peak.
        </p>
      </section>

      {/* Book */}
      <section ref={bookRef} className="wrap scroll-mt-[var(--hud-h)] pt-10" aria-label="Magazine reader">
        <div className="only-3d h-[68svh]" aria-hidden="true" />
        <div className="only-2d">
          <div className={`mx-auto grid gap-1 ${pages.length > 1 ? "grid-cols-2 max-w-5xl" : "grid-cols-1 max-w-md"}`}>
            {pages.map((p) => (
              <div key={p} className="relative panel p-0 overflow-hidden" style={{ aspectRatio: `${PAGE_W} / ${PAGE_H}` }}>
                <Image src={pageUrl(p)!} alt={`Anveshan page ${p}`} fill sizes="(min-width: 1024px) 40vw, 50vw" className="object-cover" />
              </div>
            ))}
          </div>
        </div>

        <div className="panel mt-6 p-4 flex flex-wrap items-center gap-3 justify-between" data-ui>
          <button type="button" className="btn btn--sm" onClick={() => goSpread(spread - 1)} disabled={spread === 0} aria-label="Previous pages">
            ← Prev
          </button>
          <div className="text-center min-w-0 flex-1">
            <p className="mono text-xs tracking-[0.2em] uppercase" aria-live="polite">
              {label}
            </p>
            {chapter && <p className="text-sm muted truncate">{chapter}</p>}
          </div>
          <button type="button" className="btn btn--sm" onClick={() => goSpread(spread + 1)} disabled={spread === MAX_SPREAD} aria-label="Next pages">
            Next →
          </button>
        </div>
        <p className="mono mt-4 text-center text-[0.68rem] tracking-[0.22em] uppercase text-[var(--faint)] hidden md:block">← → keys turn pages · click a page edge in the book</p>
      </section>

      {/* Contents + featured */}
      <section className="section wrap grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-12">
        <Reveal>
          <h2 className="kicker">Contents</h2>
          <ol className="mt-6 border-t border-[var(--line)]">
            {TOC.map((t) => {
              const here = spreadOf(t.page) === spread;
              return (
                <li key={t.title} className="border-b border-[var(--line)]">
                  <button
                    type="button"
                    onClick={() => goSpread(spreadOf(t.page), true)}
                    className={`w-full flex items-baseline gap-4 py-3 text-left transition-colors hover:text-[var(--cyan)] ${here ? "text-[var(--cyan)]" : ""}`}
                    aria-current={here ? "page" : undefined}
                  >
                    <span className="mono text-xs text-[var(--faint)] w-8">{String(t.page).padStart(2, "0")}</span>
                    <span className="flex-1">{t.title}</span>
                    <span aria-hidden="true" className="mono text-xs">
                      →
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </Reveal>
        <div>
          <Reveal>
            <h2 className="kicker">Bookmarks</h2>
          </Reveal>
          <div className="mt-6 grid gap-4">
            {TEASERS.map((t, i) => (
              <Reveal key={t.title} delay={i * 90}>
                <button type="button" onClick={() => goSpread(spreadOf(t.page), true)} className="panel panel--violet w-full p-6 md:p-8 text-left group" data-cursor={`Open p. ${t.page}`}>
                  <span className="mono text-xs tracking-[0.2em] uppercase text-[var(--lilac)]">
                    {t.kicker} · p. {t.page}
                  </span>
                  <span className="display-s block mt-3 group-hover:text-[var(--cyan)] transition-colors">{t.title}</span>
                  <span className="muted block mt-3">{t.text}</span>
                </button>
              </Reveal>
            ))}
            <Reveal className="panel p-6 md:p-8 flex flex-wrap items-center justify-between gap-4" delay={300}>
              <div>
                <p className="display-s">Take it offline</p>
                <p className="muted text-sm mt-1">The full edition as a PDF.</p>
              </div>
              <a href={ANVESHAN_PDF} download={pdfName} className="btn btn--solid">
                Download PDF ↓
              </a>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
