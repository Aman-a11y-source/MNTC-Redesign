import fs from "fs";
import type React from "react";
import path from "path";
import TransitionLink from "@/app/components/TransitionLink";
import { HeroCollage, PhotoMarquee } from "./AboutPhotos";
import { eventsList } from "@/app/events/eventsData";
import { teamGroups } from "@/app/team/teamData";
import { ANVESHAN_EDITION } from "@/app/anveshan/contents";
import { getSiteStats } from "@/app/lib/stats";
import ScrollReveal from "@/app/components/ScrollReveal";
import type { Metadata } from "next";
import { VALUES, FAQ } from "./milestones";

export const metadata: Metadata = {
  title: "About Us",
  description: "Maths N Tech Club, the official knowledge club of NIT Durgapur since 2004.",
};

export default function AboutPage() {
  // Scan the about-dome folder at render/build time
  const memoriesDir = path.join(process.cwd(), "public", "images", "about-dome");
  let images: string[] = [];
  try {
    if (fs.existsSync(memoriesDir)) {
      const files = fs.readdirSync(memoriesDir);
      images = files
        .filter((file) => /\.(jpg|jpeg|png|gif|webp)$/i.test(file))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
        .map((file) => `/images/about-dome/${file}`);
    }
  } catch (e) {
    console.error("Failed to read about-dome directory:", e);
  }

  // Fallback to our known 6 memories if directory is empty or inaccessible
  if (images.length === 0) {
    images = [
      "/images/memories/memory1.jpeg",
      "/images/memories/memory2.jpeg",
      "/images/memories/memory3.jpeg",
      "/images/memories/memory4.jpeg",
      "/images/memories/memory5.jpeg",
      "/images/memories/memory6.jpeg",
    ];
  }

  // Hero collage: the four strongest group / stage shots when present, else the first four.
  const preferred = ["dome_12", "dome_14", "dome_13", "dome_2"].map((n) => images.find((src) => src.includes(`/${n}.`)));
  const picks = preferred.every(Boolean) ? (preferred as string[]) : images.slice(0, 4);
  const stats = getSiteStats(eventsList, teamGroups, ANVESHAN_EDITION).slice(0, 3);

  const paragraphs = [
    "We, Maths N Tech Club are the official knowledge club of National Institute of Technology, Durgapur. Back in 2004, when the Regional Engineering College Durgapur got the status of an Institute of National Importance and was renamed as the National Institute of Technology Durgapur, Maths N Tech Club was formed.",
    "Our club was set up with the aim of creating a platform that helps in stimulating passion for mathematics and interest in the technology of today’s world. At Maths N Tech Club, we understand the importance of analytical reasoning and rational thinking. Hence, we organise a plethora of events throughout the year that aims at reinvigorating the seemingly dormant passion for mathematics and the thirst for knowledge about today’s technology.",
    "It is our continuous goal to try our best to deliver knowledge about recent technical enhancements through the various workshops that we conduct around the year. Our attempts also aim to kindle analytical reasoning and logical aptitude in the brain though various fun events and experiences.",
  ];

  return (
    <div className="page-shell">
      <div className="ambient-blob ambient-blob--purple ambient-blob--pulse top-1/4 left-1/4 w-96 h-96" />
      <div className="ambient-blob ambient-blob--cyan bottom-1/4 right-1/4 w-[450px] h-[450px]" />

      {/* Hero: title, numbers and a photo collage */}
      <section className="container-site pt-10 md:pt-16 pb-6 md:pb-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-12 lg:gap-16 items-center">
          <div className="flex flex-col items-center lg:items-start text-center lg:text-left">
            <span className="eyebrow tone-purple">Since 2004</span>
            <h1 className="page-title mt-5">
              About{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00FFDF] to-[#7C3AED]">Us</span>
            </h1>
            <div className="title-bar lg:ml-0" />
            <p className="body-copy mt-6 max-w-xl">
              Maths N Tech Club, the official knowledge club of National Institute of Technology, Durgapur.
            </p>
            <dl className="mt-8 grid grid-cols-3 w-full max-w-lg glass-panel border border-white/5 divide-x divide-white/5">
              {stats.map((s, i) => (
                <div key={s.label} className="flex flex-col-reverse items-center gap-1 px-2 py-4 sm:py-5">
                  <dt className="text-[0.65rem] sm:text-xs uppercase tracking-[0.18em] text-gray-400 text-center">{s.label}</dt>
                  <dd className={`font-space-grotesk font-black text-3xl sm:text-4xl tabular-nums ${i % 2 ? "text-[#7C3AED]" : "text-[#00FFDF]"}`}>
                    {s.value}
                    <span className="text-white/60">{s.suffix}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-8 flex flex-wrap gap-4 justify-center lg:justify-start">
              <TransitionLink href="/team" className="btn-neon btn-neon--solid tone-cyan cursor-target">Meet the Team</TransitionLink>
              <TransitionLink href="/events" className="btn-neon tone-purple cursor-target">Our Events</TransitionLink>
            </div>
          </div>
          <HeroCollage images={images} picks={picks} />
        </div>
      </section>

      <PhotoMarquee images={images} />

      <div className="container-site section-y flex flex-col items-center">
        <header className="text-center mb-10 md:mb-14">
          <span className="eyebrow tone-cyan">Who are We?</span>
          <h2 className="section-title mt-4">Our Story</h2>
          <div className="title-bar" />
        </header>

        <div className="w-full glass-panel p-6 sm:p-10 md:p-14 lg:p-16 text-left sm:text-center flex flex-col gap-8 md:gap-10 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-[#7C3AED] rounded-full blur-[100px] opacity-10 pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-[#00FFDF] rounded-full blur-[100px] opacity-10 pointer-events-none" />
          {paragraphs.map((text, i) => (
            <ScrollReveal key={i} as="p" baseRotation={0} blurStrength={4} textClassName="body-copy text-gray-200 font-medium">
              {text}
            </ScrollReveal>
          ))}
        </div>
      </div>

      {/* Mission / Vision / Values */}
      <section aria-label="Mission, vision and values" className="container-site pb-16 md:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
          {VALUES.map((v) => (
            <div key={v.title} className="glass-panel group p-7 sm:p-9 border border-white/5 hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
              <span aria-hidden="true" className="absolute -right-3 -top-6 text-[8rem] leading-none font-black opacity-10 group-hover:opacity-20 transition-opacity" style={{ color: v.tone }}>
                {v.glyph}
              </span>
              <span className="eyebrow eyebrow--sm" style={{ "--tone": v.tone } as React.CSSProperties}>
                {v.title}
              </span>
              <p className="body-copy text-gray-200 mt-5 relative">{v.text}</p>
            </div>
          ))}
        </div>
      </section>


      {/* FAQ */}
      <section aria-labelledby="faq" className="container-site section-y border-t border-white/5">
        <header className="text-center mb-10 md:mb-14">
          <span className="eyebrow tone-purple">Questions</span>
          <h2 id="faq" className="section-title mt-4">Frequently Asked</h2>
        </header>
        <div className="mx-auto max-w-3xl flex flex-col gap-3">
          {FAQ.map((f) => (
            <details key={f.q} className="faq glass-panel group border border-white/5 open:border-[#7C3AED]/40 transition-colors">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-6 py-5 text-lg sm:text-xl font-bold text-white cursor-target">
                {f.q}
                <span aria-hidden="true" className="shrink-0 text-2xl text-[#00FFDF] transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="px-6 pb-6 -mt-1 text-base sm:text-lg text-gray-300 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
