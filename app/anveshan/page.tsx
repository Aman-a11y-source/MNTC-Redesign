import type React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import ScrollReveal from "@/app/components/ScrollReveal";
import Magnetic from "@/app/components/Magnetic";
import Teasers from "./Teasers";
import AnveshanFlipbook from "./AnveshanFlipbook";
import IssueStrip from "./IssueStrip";
import pages from "@/public/anveshan/pages/pages.json";
import { ANVESHAN_EDITION, ANVESHAN_HERO, ANVESHAN_PDF, TOC } from "./contents";

const ORBIT_GLYPHS = ["∑", "π", "∞", "√", "∫", "λ", "Δ", "θ"];

export const metadata: Metadata = {
  title: "Anveshan",
  description: `Anveshan – the official tech magazine of Maths N Tech Club, NIT Durgapur. Read Edition ${ANVESHAN_EDITION} online or download it.`,
};

const BLOCKS = [
  {
    title: "A Reprieve from the Monotonous",
    text: "We are stoked to present to you the newest edition of Anveshan - the official tech magazine of Maths N Tech Club, NIT Durgapur. Feeling tired of assignments and regular 9-6 classes?",
    rotation: 2
  },
  {
    title: "Fusing Maths & Technology",
    text: "Replete with technical articles that are sure to blow up your mind, innovations of your contemporaries that would make you feel proud, and puzzles that would require your analytical skills at their peak to solve them, Anveshan is definitely the ideal magazine to provide a reprieve to you.",
    rotation: -2
  }
];

export default function AnveshanPage() {
  const pdfName = ANVESHAN_PDF.split("/").pop();
  return (
    <div className="page-shell">
      <div className="ambient-blob ambient-blob--purple ambient-blob--pulse top-1/4 left-1/4 w-[500px] h-[500px]" />
      <div className="ambient-blob ambient-blob--cyan bottom-1/4 right-1/4 w-[450px] h-[450px]" />

      <div className="container-site section-y">
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-center lg:items-start">
          {/* Magazine cover with an orbit of maths glyphs, the issue at a glance and a fan of pages */}
          <div className="w-full lg:w-[42%] flex flex-col items-center gap-10">
            <div className="relative group perspective-container">
              <div aria-hidden="true" className="anv-orbit">
                {ORBIT_GLYPHS.map((g, i) => (
                  <span key={g} style={{
                      left: `${50 + 50 * Math.sin((2 * Math.PI * i) / ORBIT_GLYPHS.length)}%`,
                      top: `${50 - 50 * Math.cos((2 * Math.PI * i) / ORBIT_GLYPHS.length)}%`,
                    }} className={i % 2 ? "text-[#7C3AED]" : "text-[#00FFDF]"}>
                    {g}
                  </span>
                ))}
              </div>
              <div className="absolute -inset-1 bg-gradient-to-r from-[#00FFDF] to-[#7C3AED] rounded-3xl blur opacity-30 group-hover:opacity-75 transition duration-1000" />
              <div className="relative bg-[#0e0d19] border border-white/10 rounded-3xl p-4 transform-3d shadow-2xl">
                <Image
                  width={600}
                  height={800}
                  src={ANVESHAN_HERO}
                  alt={`Anveshan Edition ${ANVESHAN_EDITION} cover`}
                  className="w-[240px] sm:w-[340px] lg:w-[420px] h-auto object-contain rounded-xl"
                  preload
                />
              </div>
            </div>

            <dl className="grid grid-cols-3 w-full max-w-[460px] glass-panel border border-white/5 divide-x divide-white/5">
              {[
                { v: `${pages.count}`, l: "Pages" },
                { v: `${TOC.length}`, l: "Sections" },
                { v: `#${ANVESHAN_EDITION}`, l: "Edition" },
              ].map((f, i) => (
                <div key={f.l} className="flex flex-col-reverse items-center gap-1 py-4">
                  <dt className="text-[0.65rem] sm:text-xs uppercase tracking-[0.2em] text-gray-400">{f.l}</dt>
                  <dd className={`font-space-grotesk font-black text-3xl sm:text-4xl ${i % 2 ? "text-[#7C3AED]" : "text-[#00FFDF]"}`}>{f.v}</dd>
                </div>
              ))}
            </dl>

            <IssueStrip />
          </div>

          {/* Scrolling copy */}
          <div className="w-full lg:w-[58%] flex flex-col gap-10 lg:gap-12">
            <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
              <span className="eyebrow tone-purple mb-5">Official Release · Edition {ANVESHAN_EDITION}</span>
              <h1 className="page-title mb-5">
                Anve<span className="text-transparent bg-clip-text bg-gradient-to-r from-[#7C3AED] to-[#a78bfa] neon-glow-purple">shan</span>
              </h1>
              <p className="text-lg sm:text-xl md:text-2xl font-bold tracking-wider text-[#00FFDF] uppercase neon-glow-cyan">
                The Official Tech Magazine of MNTC, NIT Durgapur
              </p>
            </div>

            {BLOCKS.map((b) => (
              <div key={b.title} className="flex flex-col items-center lg:items-start text-center lg:text-left">
                <ScrollReveal baseRotation={b.rotation} blurStrength={6} containerClassName="mb-5" textClassName="section-title">
                  {b.title}
                </ScrollReveal>
                <ScrollReveal as="p" baseRotation={0} blurStrength={4} containerClassName="max-w-2xl" textClassName="body-copy">
                  {b.text}
                </ScrollReveal>
              </div>
            ))}

            <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
              <ScrollReveal baseRotation={1} blurStrength={6} containerClassName="mb-5" textClassName="section-title">
                Get Your Copy Now
              </ScrollReveal>
              <ScrollReveal as="p" baseRotation={0} blurStrength={4} containerClassName="max-w-2xl mb-8" textClassName="body-copy">
                Dive deep into coding patterns, mathematical concepts, visual designs, and alumni stories. Flip through Anveshan Edition {ANVESHAN_EDITION} right here, or download the full magazine.
              </ScrollReveal>
              <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                <Magnetic>
                  <a href="#read" className="btn-neon tone-purple cursor-target">Read Online</a>
                </Magnetic>
                <Magnetic>
                  <a href={ANVESHAN_PDF} download={pdfName} className="btn-neon btn-neon--solid tone-cyan cursor-target">
                    Download PDF
                  </a>
                </Magnetic>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Flipbook reader */}
      <section id="read" className="container-site section-y scroll-mt-24">
        <div className="text-center mb-10 md:mb-12">
          <span className="eyebrow tone-cyan">Read Online</span>
          <h2 className="section-title mt-4">Flip Through Anveshan</h2>
          <div className="title-bar" />
        </div>
        <Teasers />
        <AnveshanFlipbook />
      </section>
    </div>
  );
}
