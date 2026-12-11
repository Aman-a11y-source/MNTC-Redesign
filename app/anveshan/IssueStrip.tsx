"use client";

import Image from "next/image";
import { FLIPBOOK_GOTO } from "@/app/components/flipbook-events";
import pages from "@/public/anveshan/pages/pages.json";
import { ANVESHAN_PAGES, TOC } from "./contents";

const thumb = (n: number) => `${ANVESHAN_PAGES}/page-${String(n).padStart(3, "0")}.webp`;

/** Pages shown in the "Inside this issue" fan (PDF page numbers). */
const PICKS = [9, 18, 25, 39];

/** A fan of page thumbnails under the cover; each opens the flipbook at that page. */
export default function IssueStrip() {
  const titleOf = (p: number) => TOC.find((t) => t.page === p)?.title ?? `Page ${p}`;
  return (
    <div className="w-full max-w-[460px] mx-auto">
      <p className="text-xs sm:text-sm uppercase tracking-[0.25em] text-gray-400 text-center mb-4">Inside this issue</p>
      <div className="flex justify-center">
        {PICKS.map((p, i) => (
          <button
            key={p}
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent(FLIPBOOK_GOTO, { detail: p }))}
            aria-label={`Read “${titleOf(p)}” on page ${p}`}
            title={titleOf(p)}
            style={{ aspectRatio: `${pages.width} / ${pages.height}`, "--r": `${(i - 1.5) * 6}deg` } as React.CSSProperties}
            className="issue-page relative w-[22%] -mx-[1.5%] overflow-hidden rounded-lg border border-white/10 bg-[#f5f3ee] cursor-target"
          >
            <Image fill src={thumb(p)} alt="" sizes="110px" className="object-cover" />
            <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[0.6rem] sm:text-xs font-bold text-[#00FFDF] py-1 text-center">p. {p}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
