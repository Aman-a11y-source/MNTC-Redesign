import fs from "fs";
import type React from "react";
import path from "path";
import DomeGallery from "@/app/components/DomeGallery";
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

  const paragraphs = [
    "We, Maths N Tech Club are the official knowledge club of National Institute of Technology, Durgapur. Back in 2004, when the Regional Engineering College Durgapur got the status of an Institute of National Importance and was renamed as the National Institute of Technology Durgapur, Maths N Tech Club was formed.",
    "Our club was set up with the aim of creating a platform that helps in stimulating passion for mathematics and interest in the technology of today’s world. At Maths N Tech Club, we understand the importance of analytical reasoning and rational thinking. Hence, we organise a plethora of events throughout the year that aims at reinvigorating the seemingly dormant passion for mathematics and the thirst for knowledge about today’s technology.",
    "It is our continuous goal to try our best to deliver knowledge about recent technical enhancements through the various workshops that we conduct around the year. Our attempts also aim to kindle analytical reasoning and logical aptitude in the brain though various fun events and experiences.",
  ];

  return (
    <div className="page-shell">
      <div className="ambient-blob ambient-blob--purple ambient-blob--pulse top-1/4 left-1/4 w-96 h-96" />
      <div className="ambient-blob ambient-blob--cyan bottom-1/4 right-1/4 w-[450px] h-[450px]" />

      {/* Interactive dome gallery */}
      <section className="relative w-full h-[55svh] min-h-[380px] overflow-hidden border-b border-white/5">
        <div className="absolute top-[8%] left-1/2 -translate-x-1/2 text-center z-20 pointer-events-none select-none px-6 w-full">
          <h1 className="section-title [text-shadow:0_2px_16px_rgba(0,0,0,0.9)]">Our Interactive Dome</h1>
          <p className="mt-2 text-sm sm:text-base tracking-[0.2em] uppercase text-gray-200 [text-shadow:0_1px_10px_rgba(0,0,0,1)]">Drag to explore · click a photo</p>
        </div>
        <div className="w-full h-full relative z-10">
          <DomeGallery images={images} grayscale={false} />
        </div>
      </section>

      <div className="container-site section-y flex flex-col items-center">
        <header className="text-center mb-10 md:mb-14">
          <h2 className="page-title">About Us</h2>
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
