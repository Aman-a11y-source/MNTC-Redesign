"use client";

import Image from "next/image";
import { FLIPBOOK_GOTO } from "@/app/components/flipbook-events";
import pages from "@/public/anveshan/pages/pages.json";
import { ANVESHAN_PAGES, TEASERS } from "./contents";

const thumb = (n: number) => `${ANVESHAN_PAGES}/page-${String(n).padStart(3, "0")}.webp`;

/** Article cards that open the flipbook at the right page. */
export default function Teasers() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 md:gap-5 mb-8 md:mb-12">
      {TEASERS.map((t, i) => (
        <button
          key={t.page}
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent(FLIPBOOK_GOTO, { detail: t.page }))}
          className="glass-panel group text-left flex gap-4 p-4 sm:p-5 border border-white/5 hover:border-[#00FFDF]/40 hover:-translate-y-1 transition-all duration-300 cursor-target"
        >
          <div style={{ aspectRatio: `${pages.width} / ${pages.height}` }} className="relative w-20 sm:w-24 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#f5f3ee]">
            <Image fill src={thumb(t.page)} alt="" sizes="96px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
          </div>
          <div className="min-w-0 flex flex-col">
            <span className={`eyebrow eyebrow--sm self-start ${i % 2 ? "tone-purple" : "tone-cyan"}`}>{t.kicker}</span>
            <h3 className="text-lg sm:text-xl font-bold text-white mt-2 leading-snug">{t.title}</h3>
            <p className="text-sm sm:text-base text-gray-400 mt-1 line-clamp-2">{t.text}</p>
            <span className="mt-auto pt-2 text-sm font-bold tracking-wider uppercase text-[#00FFDF] group-hover:underline">
              Read on page {t.page} &rarr;
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}
