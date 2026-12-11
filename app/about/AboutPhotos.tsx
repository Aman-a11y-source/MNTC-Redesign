"use client";

import Image from "next/image";
import { useState } from "react";
import Lightbox from "@/app/components/Lightbox";
import "./about.css";

/** Layout of the hero collage: position, size and tilt of each card (percent of the frame). */
const COLLAGE = [
  { left: "0%", top: "10%", width: "64%", rotate: -5, z: 2 },
  { left: "44%", top: "0%", width: "56%", rotate: 4, z: 3 },
  { left: "6%", top: "56%", width: "50%", rotate: 3, z: 4 },
  { left: "60%", top: "46%", width: "34%", rotate: -4, z: 5 },
];

/** Tilted, overlapping photo cards beside the About title. Click a photo to open it. */
export function HeroCollage({ images, picks }: { images: string[]; picks: string[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <div className="about-collage relative w-full max-w-[600px] aspect-[6/5] mx-auto">
        {picks.map((src, i) => {
          const c = COLLAGE[i];
          return (
            <button
              key={src}
              type="button"
              onClick={() => setOpen(Math.max(0, images.indexOf(src)))}
              aria-label={`Open club photo ${i + 1}`}
              className="about-card absolute cursor-target"
              style={{ left: c.left, top: c.top, width: c.width, zIndex: c.z, "--r": `${c.rotate}deg`, "--d": `${i * 0.12}s` } as React.CSSProperties}
            >
              <Image src={src} alt="" width={640} height={480} sizes="(min-width: 1024px) 340px, 60vw" className="w-full h-auto aspect-[4/3] object-cover rounded-xl" preload={i < 2} />
            </button>
          );
        })}
        <div aria-hidden="true" className="about-badge absolute z-10 -bottom-2 left-[46%] sm:left-[50%]">
          <span className="text-[0.65rem] sm:text-xs tracking-[0.25em] text-gray-300">EST.</span>
          <span className="font-space-grotesk font-black text-2xl sm:text-3xl text-white leading-none">2004</span>
        </div>
      </div>
      <Lightbox images={images} index={open} onChange={setOpen} label="Club photo" />
    </>
  );
}

/** Two rows of club photos drifting in opposite directions; hover pauses, click opens. */
export function PhotoMarquee({ images }: { images: string[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const half = Math.ceil(images.length / 2);
  const rows = [images.slice(0, half), images.slice(half)];
  return (
    <section aria-label="Club photos" className="about-marquee relative py-6 md:py-10 flex flex-col gap-4 md:gap-6">
      {rows.map((row, r) => (
        <div key={r} className="about-marquee__row">
          <div className={`about-marquee__track ${r ? "about-marquee__track--rev" : ""}`}>
            {[...row, ...row].map((src, i) => {
              const idx = r * half + (i % row.length);
              const copy = i >= row.length;
              return (
                <button
                  key={i}
                  type="button"
                  tabIndex={copy ? -1 : 0}
                  aria-hidden={copy || undefined}
                  aria-label={copy ? undefined : `Open club photo ${idx + 1}`}
                  onClick={() => setOpen(idx)}
                  className="about-marquee__item cursor-target"
                >
                  <Image src={src} alt="" width={420} height={300} sizes="(min-width: 768px) 320px, 220px" className="h-full w-full object-cover" />
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <Lightbox images={images} index={open} onChange={setOpen} label="Club photo" />
    </section>
  );
}
