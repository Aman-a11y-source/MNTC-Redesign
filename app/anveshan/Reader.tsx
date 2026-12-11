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
import PageHero from "@/app/ui/PageHero";
import SectionHead from "@/app/ui/SectionHead";
import { ANVESHAN_EDITION, ANVESHAN_PDF, TEASERS, TOC } from "./contents";
import { MAX_SPREAD, PAGE_COUNT, PAGE_H, PAGE_W, clampSpread, pageUrl, pagesOf, spreadOf } from "./book";

const BLOCKS = [
  {
    title: "A Reprieve from the Monotonous",
    text: "We are stoked to present to you the newest edition of Anveshan - the official tech magazine of Maths N Tech Club, NIT Durgapur. Feeling tired of assignments and regular 9-6 classes?",
  },
  {
    title: "Fusing Maths & Technology",
    text: "Replete with technical articles that are sure to blow up your mind, innovations of your contemporaries that would make you feel proud, and puzzles that would require your analytical skills at their peak to solve them, Anveshan is definitely the ideal magazine to provide a reprieve to you.",
  },
];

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

      <PageHero
        eyebrow={`Official Release · Edition ${ANVESHAN_EDITION}`}
        title={
          <>
            Anve<span className="holo">shan</span>
          </>
        }
        lede="The Official Tech Magazine of MNTC, NIT Durgapur"
        actions={
          <>
            <a href="#read" className="btn btn--solid">
              Read Online
            </a>
            <a href={ANVESHAN_PDF} download={pdfName} className="btn btn--violet">
              Download PDF
            </a>
          </>
        }
      />

      <section className="section wrap grid xl:grid-cols-2 gap-x-16 gap-y-16" data-dim>
        {BLOCKS.map((b) => (
          <SectionHead key={b.title} eyebrow="Anveshan" title={b.title} text={b.text} />
        ))}
      </section>

      {/* Book */}
      <section ref={bookRef} id="read" className="wrap scroll-mt-[var(--hud-h)] pt-10" aria-labelledby="read-title">
        <SectionHead id="read-title" eyebrow="Read Online" title="Flip Through Anveshan" />
        <div className="only-3d h-[68svh]" aria-hidden="true" data-p={0.7} />
        <div className="only-2d mt-12">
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
        <p className="hint text-center mt-4! hidden md:block">← → keys turn pages · click a page to turn it</p>
      </section>

      {/* Contents + featured */}
      <section data-dim data-p={1} className="section wrap pb-0! grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-12">
        <Reveal>
          <p className="kicker">Contents</p>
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
            <p className="kicker">Featured</p>
          </Reveal>
          <div className="mt-6 grid gap-4">
            {TEASERS.map((t, i) => (
              <Reveal key={t.title} delay={i * 90}>
                <button type="button" onClick={() => goSpread(spreadOf(t.page), true)} className="panel panel--violet w-full pad text-left group">
                  <span className="kicker text-[var(--lilac)]!">
                    {t.kicker} · p. {t.page}
                  </span>
                  <span className="card-title block mt-4">{t.title}</span>
                  <span className="muted block mt-3">{t.text}</span>
                  <span className="cta cta--violet mt-5">
                    Read <span aria-hidden="true">→</span>
                  </span>
                </button>
              </Reveal>
            ))}

          </div>
        </div>
      </section>
      <section className="section wrap" data-dim>
        <SectionHead
          eyebrow="Download"
          title="Get Your Copy Now"
          text={`Dive deep into coding patterns, mathematical concepts, visual designs, and alumni stories. Flip through Anveshan Edition ${ANVESHAN_EDITION} right here, or download the full magazine.`}
        />
        <Reveal className="hero-actions">
          <a href="#read" className="btn btn--solid">
            Read Online
          </a>
          <a href={ANVESHAN_PDF} download={pdfName} className="btn btn--violet">
            Download PDF
          </a>
        </Reveal>
      </section>
    </>
  );
}
