"use client";

import Image from "next/image";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import ScrollReveal from "@/app/components/ScrollReveal";
import DriftWall from "@/app/components/DriftWall";
import TextType from "@/app/components/TextType";
import FloatingTextBg from "@/app/components/FloatingTextBg";
import TextMarqueeBelt from "@/app/components/TextMarqueeBelt";
import TransitionLink from "@/app/components/TransitionLink";
import Magnetic from "@/app/components/Magnetic";
import DotGrid from "@/app/components/DotGrid";
import StatsStrip from "@/app/components/StatsStrip";
import Lightbox from "@/app/components/Lightbox";
import VelocitySkew from "@/app/components/fx/VelocitySkew";
import dynamic from "next/dynamic";
import { useNow } from "@/app/hooks/useNow";
import type { SiteStat } from "@/app/lib/stats";
import pages from "@/public/anveshan/pages/pages.json";
import { ANVESHAN_EDITION, ANVESHAN_PAGES } from "./anveshan/contents";
import { useIsMobile, useReducedMotion, prefersReducedMotion, REDUCED_MOTION } from "@/app/hooks/useMediaQuery";
import { getUpcoming, sortByDateDesc, formatDate, type EventItem } from "@/app/lib/events";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

// WebGL hero art, loaded after first paint; the illustration shows until it is running.
const ParticleHero = dynamic(() => import("@/app/components/fx/ParticleHero"), { ssr: false });

const GALLERY_PHOTOS = [
  "/images/landing-gallery/farewell_1.jpg",
  "/images/landing-gallery/event_1.jpg",
  "/images/landing-gallery/event_6.jpg",
  "/images/landing-gallery/farewell_2.jpg",
  "/images/landing-gallery/event_2.jpg",
  "/images/landing-gallery/event_7.jpg",
  "/images/landing-gallery/farewell_3.jpg",
  "/images/landing-gallery/event_3.jpg",
  "/images/landing-gallery/event_8.jpg",
  "/images/landing-gallery/farewell_4.jpg",
  "/images/landing-gallery/event_4.jpg",
  "/images/landing-gallery/event_9.jpg",
  "/images/landing-gallery/farewell_5.jpg",
  "/images/landing-gallery/event_5.jpg",
  "/images/landing-gallery/event_10.jpg",
];
const GALLERY_ITEMS = Array.from({ length: 24 }, (_, i) => ({
  image: GALLERY_PHOTOS[i % GALLERY_PHOTOS.length],
  title: "",
}));



const CATEGORY_LABEL: Record<string, string> = {
  WORKSHOPS: "Workshop",
  "AAROHAN EVENTS": "Aarohan Event",
  "FINANCE EVENTS": "Finance Event",
  "FUN EVENTS": "Fun Event",
  HACKATHON: "Hackathon",
};

const PILLARS = [
  {
    n: "01",
    tone: "cyan" as const,
    glyph: "π",
    title: "Mathematics & logic",
    word: "MATHS",
    text: "At our core, we explore the deep beauty of mathematics. From statistical modeling and game theory to complex quantitative ciphers and logical analysis, we cultivate the skills required to unlock numerical secrets.",
  },
  {
    n: "02",
    tone: "purple" as const,
    glyph: "</>",
    title: "Software & technology",
    word: "TECH",
    text: "We merge code with logic. By constructing digital tools, exploring data structures and algorithms, building modern web interfaces, and diving into cloud solutions, we pave the way for technical excellence.",
  },
  {
    n: "03",
    tone: "cyan" as const,
    glyph: "❖",
    title: "Design & Media",
    word: "DESIGN",
    text: "Creativity is our lens. We design vector assets, render motion graphics, compose visual identities, and compile stories to establish a compelling brand presence for our club in all verticals.",
  },
];

const TONE = {
  cyan: { hex: "#00FFDF", cls: "tone-cyan", word: "text-cyan-500/25" },
  purple: { hex: "#7C3AED", cls: "tone-purple", word: "text-purple-500/20" },
};

export interface HomeProps {
  events: EventItem[];
  /** Event ids for "Major Club Events" (FEATURED_EVENT_IDS in eventsData.ts), in order. */
  featuredIds: string[];
  stats: SiteStat[];
}

export default function Home({ events, featuredIds, stats }: HomeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const reduced = useReducedMotion();
  const now = useNow();
  const [photo, setPhoto] = useState<number | null>(null);
  const nextUp = now ? getUpcoming(events, now)[0] : undefined;
  const latest: EventItem | undefined = nextUp ?? sortByDateDesc(events)[0];
  const featured = featuredIds
    .map((id) => events.find((e) => e.id === id))
    .filter((e): e is EventItem => Boolean(e));

  // Hero entrance – waits for the intro loader when it is playing.
  useLayoutEffect(() => {
    const hero = heroRef.current;
    if (!hero || prefersReducedMotion()) return;
    const lines = hero.querySelectorAll(".hero-line");
    const art = hero.querySelector(".hero-art");
    gsap.set(lines, { yPercent: 110, opacity: 0 });
    gsap.set(art, { scale: 0.92, opacity: 0 });

    const play = () => {
      gsap.to(lines, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.09, ease: "power4.out" });
      gsap.to(art, { scale: 1, opacity: 1, duration: 1.1, ease: "power3.out", delay: 0.15 });
    };

    if (document.documentElement.classList.contains("intro-playing")) {
      let played = false;
      const once = () => {
        if (played) return;
        played = true;
        play();
      };
      window.addEventListener("mntc:intro-done", once, { once: true });
      const failsafe = window.setTimeout(once, 4600); // matches the intro's CSS failsafe
      return () => {
        window.removeEventListener("mntc:intro-done", once);
        window.clearTimeout(failsafe);
      };
    }
    play();
  }, []);

  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(`not ${REDUCED_MOTION}`, () => {
      // Sections 2 & 3 slide in from opposite sides
      const slideIn = (selector: string, trigger: string, x: number) =>
        gsap.fromTo(selector, { x, opacity: 0 }, {
          x: 0, opacity: 1, duration: 1, ease: "power3.out",
          scrollTrigger: { trigger, start: "top bottom-=15%", toggleActions: "play none none reverse" },
        });
      slideIn(".sec2-text", ".sec2-container", -60);
      slideIn(".sec2-image", ".sec2-container", 60);
      slideIn(".sec3-text", ".sec3-container", 60);
      slideIn(".sec3-image", ".sec3-container", -60);

      // Alternating event rows
      gsap.utils.toArray<HTMLElement>(".event-row").forEach((row) => {
        const reversed = row.classList.contains("lg:flex-row-reverse");
        const st = { trigger: row, start: "top bottom-=10%", toggleActions: "play none none reverse" };
        gsap.fromTo(row.querySelector(".event-img-wrap"), { x: reversed ? 50 : -50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: "power2.out", scrollTrigger: st });
        gsap.fromTo(row.querySelector(".event-txt-wrap"), { x: reversed ? -50 : 50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8, ease: "power2.out", scrollTrigger: st });
      });
    });

    // Pinned horizontal scroll for the pillars (desktop only)
    mm.add(`(min-width: 768px) and (not ${REDUCED_MOTION})`, () => {
      const track = trackRef.current;
      const pin = pinRef.current;
      if (!track || !pin) return;
      gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: {
          trigger: pin,
          pin: true,
          scrub: 1,
          start: "top top",
          end: () => `+=${track.scrollWidth - window.innerWidth}`,
          invalidateOnRefresh: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div className="page-shell">
      <FloatingTextBg />

      <div className="ambient-blob ambient-blob--purple ambient-blob--pulse top-1/4 left-1/4 w-96 h-96" />
      <div className="ambient-blob ambient-blob--cyan bottom-1/4 right-1/4 w-[450px] h-[450px]" />

      {/* ───────── Hero ───────── */}
      <div ref={heroRef} className="relative w-full overflow-hidden">
        <DotGrid />
        <section className="container-site relative flex flex-col lg:flex-row items-center justify-between min-h-[calc(100svh-var(--header-h))] py-8 select-none gap-6 lg:gap-14">
          <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left justify-center w-full">
            <h1 className="font-space-grotesk tracking-tight leading-[0.92] font-black text-white text-5xl sm:text-7xl lg:text-8xl xl:text-9xl uppercase">
              <span className="block overflow-hidden pb-1"><span className="hero-line block foil">Maths</span></span>
              <span className="block overflow-hidden pb-1"><span className="hero-line block">N Tech</span></span>
              <span className="block overflow-hidden pb-1"><span className="hero-line block">Club</span></span>
            </h1>

            <div className="mt-5 font-space-grotesk tracking-widest text-[#00FFDF] uppercase flex items-center justify-center lg:justify-start text-2xl sm:text-3xl lg:text-4xl font-bold min-h-[1.5em]">
              <TextType
                text={["BEYOND INFINITY", "MATHS N TECH CLUB"]}
                typingSpeed={60}
                deletingSpeed={40}
                pauseDuration={2500}
                showCursor
                cursorCharacter="|"
                cursorClassName="text-[#00FFDF]"
              />
            </div>

            <div className="hero-line mt-8 flex flex-wrap justify-center lg:justify-start gap-3 sm:gap-4">
              <Magnetic>
                <TransitionLink href="/events" className="btn-neon btn-neon--solid tone-cyan cursor-target">
                  Explore Events <span aria-hidden="true">&rarr;</span>
                </TransitionLink>
              </Magnetic>
              <Magnetic>
                <TransitionLink href="/anveshan#read" className="btn-neon tone-purple cursor-target">
                  Read Anveshan
                </TransitionLink>
              </Magnetic>
            </div>
          </div>

          <div className="hero-art flex-1 flex justify-center items-center w-full mt-4 lg:mt-0">
            <div className="relative max-w-[320px] sm:max-w-[380px] lg:max-w-[460px] w-full flex justify-center aspect-[721/751]">
              <Image
                width={460}
                height={480}
                src="/images/maths.svg"
                alt="Maths N Tech Club illustration"
                className="hero-fallback w-full h-auto object-contain"
                preload
              />
              {!reduced && <ParticleHero />}
            </div>
          </div>
        </section>
      </div>

      <StatsStrip stats={stats} />

      <TextMarqueeBelt dir={1} dur={36} color="#00FFDF" opacity={0.06} />

      {/* ───────── Who are we ───────── */}
      <section className="container-site section-y sec2-container">
        <div className="glass-panel p-6 md:p-12 flex flex-col lg:flex-row items-center justify-between gap-10 relative overflow-hidden">
          <div className="absolute -left-20 -bottom-20 w-80 h-80 opacity-20 pointer-events-none motion-safe:animate-[spin_20s_linear_infinite]">
            <Image width={320} height={320} src="/home/who are we shape.png" alt="" className="w-full h-full object-contain" />
          </div>

          <div className="flex-1 z-10 sec2-text">
            <span className="eyebrow tone-cyan mb-5">About The Club</span>
            <ScrollReveal baseRotation={2} blurStrength={6} containerClassName="mb-5" textClassName="section-title">
              Who are We?
            </ScrollReveal>
            <ScrollReveal as="p" baseRotation={0} blurStrength={4} containerClassName="mb-8 max-w-2xl" textClassName="body-copy">
              We are the official knowledge club of National Institute of Technology, Durgapur. Established in 2004, the aim of our club is to create a platform that encourages one to stimulate their love and passion for mathematics in this world of technology. It is our goal to fabricate the perfect balance of Maths and Technology by hosting various events, webinars and workshops that inspire one to explore new fields and innovations.
            </ScrollReveal>
            <Magnetic className="hidden lg:inline-flex">
              <TransitionLink href="/about" className="btn-neon tone-cyan cursor-target">Know More About Us</TransitionLink>
            </Magnetic>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center z-10 gap-6 sec2-image">
            <div className="relative w-full flex justify-center hover:scale-[1.03] transition-transform duration-500 max-w-[240px] sm:max-w-[280px] lg:max-w-[340px]">
              <Image width={280} height={280} src="/home/question vector.png" alt="" className="w-full h-auto object-contain" />
            </div>
            <TransitionLink href="/about" className="btn-neon tone-cyan cursor-target lg:hidden">Know More About Us</TransitionLink>
          </div>
        </div>
      </section>

      <TextMarqueeBelt dir={-1} dur={42} color="#7C3AED" opacity={0.06} />

      {/* ───────── Meet the team ───────── */}
      <section className="container-site section-y sec3-container">
        <div className="glass-panel p-6 md:p-12 flex flex-col-reverse lg:flex-row items-center justify-between gap-10 relative overflow-hidden">
          <div className="flex-1 flex flex-col items-center justify-center z-10 gap-6 sec3-image">
            <div className="relative w-full flex justify-center hover:scale-[1.03] transition-transform duration-500 max-w-[260px] sm:max-w-[300px] lg:max-w-[380px]">
              <Image width={380} height={280} src="/home/team.png" alt="" className="w-full h-auto object-contain" />
            </div>
            <TransitionLink href="/team" className="btn-neon tone-purple cursor-target lg:hidden">Meet the Team</TransitionLink>
          </div>

          <div className="flex-1 z-10 flex flex-col items-center lg:items-end text-center lg:text-right sec3-text">
            <span className="eyebrow tone-purple mb-5">The Family</span>
            <ScrollReveal baseRotation={-2} blurStrength={6} containerClassName="mb-5" textClassName="section-title">
              Meet the people making it happen
            </ScrollReveal>
            <ScrollReveal as="p" baseRotation={0} blurStrength={4} containerClassName="mb-8 max-w-2xl" textClassName="body-copy">
              Be it the smallest achievements or the largest accomplishments, it requires the support and dedication of every member of the team. All our endeavours are nothing but a display of the united attempts of our zestful squad. Meet the MNTC family, the dynamic gang behind it all.
            </ScrollReveal>
            <Magnetic className="hidden lg:inline-flex">
              <TransitionLink href="/team" className="btn-neon tone-purple cursor-target">Meet the Team</TransitionLink>
            </Magnetic>
          </div>
        </div>
      </section>

      <TextMarqueeBelt dir={1} dur={30} color="#00FFDF" opacity={0.06} />

      {/* ───────── Pillars (vertical on mobile, pinned horizontal on desktop) ───────── */}
      <div ref={pinRef} className="relative w-full overflow-hidden bg-[#07060b] border-y border-white/5">
        <div ref={trackRef} className="flex flex-col md:motion-safe:flex-row md:motion-safe:flex-nowrap h-auto md:motion-safe:h-screen items-center w-full md:motion-safe:w-[300vw]">
          {PILLARS.map((p, i) => {
            const t = TONE[p.tone];
            return (
              <div
                key={p.n}
                className={`w-full md:motion-safe:w-screen h-auto md:motion-safe:h-full flex flex-col lg:flex-row justify-center items-center px-6 md:px-20 py-12 md:motion-safe:py-0 text-center lg:text-left gap-6 lg:gap-10 select-none relative ${i % 2 ? "bg-[#060409]" : "bg-[#07060b]"} ${i < PILLARS.length - 1 ? "border-b md:motion-safe:border-b-0 border-white/5" : ""}`}
              >
                <div aria-hidden="true" className="absolute inset-0 opacity-5 pointer-events-none flex justify-center items-center overflow-hidden">
                  <span className="text-[35vw] md:text-[40vw] font-bold" style={{ color: t.hex }}>{p.glyph}</span>
                </div>
                <div className="lg:flex-1 flex flex-col justify-center z-10 max-w-2xl">
                  <span className="text-base sm:text-lg font-bold tracking-widest uppercase mb-3" style={{ color: t.hex }}>Pillar {p.n}</span>
                  <h2 className="section-title mb-4 lg:mb-6">{p.title}</h2>
                  <p className="body-copy text-gray-400">{p.text}</p>
                </div>
                <div aria-hidden="true" className="hidden lg:flex flex-1 justify-center items-center z-10 max-w-md">
                  <VelocitySkew strength={1.6}>
                    <div className={`text-8xl font-black font-space-grotesk tracking-tighter ${t.word}`}>{p.word}</div>
                  </VelocitySkew>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <TextMarqueeBelt dir={-1} dur={38} color="#7C3AED" opacity={0.06} />

      {/* ───────── Latest ───────── */}
      <section className="container-site pt-12 md:pt-20 select-none" aria-labelledby="latest-title">
        <div className="text-center mb-8 md:mb-10">
          <span className="eyebrow tone-purple">What&rsquo;s new</span>
          <h2 id="latest-title" className="section-title mt-4">Latest from MNTC</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          {latest && (
          <TransitionLink
            href={`/events/${latest.id}`}
            className="glass-panel group flex items-center gap-5 p-5 sm:p-6 border border-white/5 hover:border-[#00FFDF]/40 transition-all duration-300 hover:-translate-y-1 cursor-target"
          >
            <div className="relative w-28 sm:w-32 aspect-[3/4] shrink-0 overflow-hidden rounded-xl border border-white/10">
              <Image fill src={latest.image} alt="" sizes="128px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div className="min-w-0">
              <span className={`eyebrow eyebrow--sm ${nextUp ? "tone-purple" : "tone-cyan"}`}>{nextUp ? "Next event" : "Latest event"}</span>
              <h3 className="card-title mt-3 line-clamp-2">{latest.title}</h3>
              <p className="text-base sm:text-lg font-semibold text-[#00FFDF] mt-1">{formatDate(latest)}</p>
              <span className="mt-3 inline-flex items-center gap-1 font-bold tracking-wider text-white group-hover:text-[#00FFDF] transition-colors">
                {nextUp?.registerUrl ? "Register" : "View event"} <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">&rarr;</span>
              </span>
            </div>
          </TransitionLink>
          )}
          <TransitionLink
            href="/anveshan#read"
            className="glass-panel group flex items-center gap-5 p-5 sm:p-6 border border-white/5 hover:border-[#7C3AED]/50 transition-all duration-300 hover:-translate-y-1 cursor-target"
          >
            <div style={{ aspectRatio: `${pages.width} / ${pages.height}` }} className="relative w-28 sm:w-32 shrink-0 overflow-hidden rounded-xl border border-white/10">
              <Image fill src={`${ANVESHAN_PAGES}/page-001.webp`} alt="" sizes="128px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <div className="min-w-0">
              <span className="eyebrow eyebrow--sm tone-purple">Magazine</span>
              <h3 className="card-title mt-3">Anveshan · Edition {ANVESHAN_EDITION}</h3>
              <p className="text-base sm:text-lg text-gray-400 mt-1">Our annual technical magazine</p>
              <span className="mt-3 inline-flex items-center gap-1 font-bold tracking-wider text-white group-hover:text-[#7C3AED] transition-colors">
                Flip through it <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">&rarr;</span>
              </span>
            </div>
          </TransitionLink>
        </div>
      </section>

      {/* ───────── Featured events ───────── */}
      <section className="container-site section-y select-none">
        <div className="text-center mb-10 md:mb-16">
          <span className="eyebrow tone-cyan">Our Brand</span>
          <ScrollReveal baseRotation={2} blurStrength={6} containerClassName="mt-4" textClassName="section-title">
            Major Club Events
          </ScrollReveal>
        </div>

        <div className="flex flex-col gap-12 md:gap-16 lg:gap-24">
          {featured.map((ev, i) => {
            const reversed = i % 2 === 1;
            const tone = reversed ? TONE.purple : TONE.cyan;
            return (
              <div key={ev.id} className={`event-row flex flex-col ${reversed ? "lg:flex-row-reverse" : "lg:flex-row"} items-center justify-between gap-10`}>
                <div className="flex-1 flex justify-center items-center w-full event-img-wrap">
                  <TransitionLink href={`/events/${ev.id}`} aria-label={`${ev.title} details`} className="relative group block max-w-[240px] sm:max-w-[300px] lg:max-w-[360px] w-full hover:scale-[1.03] transition-transform duration-500 cursor-target">
                    <div className="absolute -inset-1.5 rounded-3xl blur opacity-15 group-hover:opacity-40 transition duration-1000 bg-gradient-to-r from-[#00FFDF] to-[#7C3AED]" />
                    <Image
                      width={360}
                      height={480}
                      src={ev.image}
                      alt={`${ev.title} poster`}
                      sizes="(max-width: 640px) 90vw, 360px"
                      className="relative z-10 w-full h-auto object-contain rounded-2xl shadow-xl border border-white/5"
                    />
                  </TransitionLink>
                </div>
                <div className={`flex-1 z-10 event-txt-wrap text-center ${reversed ? "lg:text-right" : "lg:text-left"}`}>
                  <span className={`eyebrow ${tone.cls}`}>{CATEGORY_LABEL[ev.category]}</span>
                  <h3 className="card-title mt-4 mb-4">{ev.title}</h3>
                  {/* smaller screens: first paragraph only; desktop: the full text */}
                  <p className="body-copy mb-6 line-clamp-5 lg:hidden">{ev.description.split(/\n\s*\n/)[0]}</p>
                  <p className="body-copy whitespace-pre-line mb-8 hidden lg:block">{ev.description}</p>
                  <Magnetic>
                    <TransitionLink href={`/events/${ev.id}`} className={`btn-neon ${tone.cls} cursor-target`}>
                      Explore Details
                    </TransitionLink>
                  </Magnetic>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <TextMarqueeBelt dir={1} dur={34} color="#00FFDF" opacity={0.06} />

      {/* ───────── Gallery ───────── */}
      <section className="container-site section-y select-none">
        <div className="text-center mb-8 md:mb-10">
          <span className="eyebrow tone-purple">Memories</span>
          <h2 className="section-title mt-4">Club Gallery</h2>
          <p className="body-copy text-gray-400 mt-3">Real moments, real people.</p>
        </div>

        <div className="relative w-full h-[480px] md:h-[580px] bg-[#0c0b11] border border-white/5 overflow-hidden rounded-3xl">
          <DriftWall
            items={GALLERY_ITEMS}
            columns={isMobile ? 5 : 8}
            tileWidth={isMobile ? 120 : 190}
            tileHeight={isMobile ? 80 : 126}
            gap={isMobile ? 10 : 16}
            radius={isMobile ? 8 : 12}
            tilt={isMobile ? 6 : 14}
            turn={isMobile ? -6 : -12}
            perspective={1200}
            depth={100}
            speed={28}
            direction="up"
            variance={0.35}
            parallax={0.5}
            lift={isMobile ? 28 : 56}
            fade={0.5}
            dim={0.6}
            overlayColor="#08070d"
            onSelect={(item) => setPhoto(GALLERY_PHOTOS.indexOf(item.image))}
          />
        </div>

        <p className="text-center mt-6 text-sm sm:text-base tracking-[0.2em] text-gray-400 uppercase">
          <span className="hidden [@media(hover:hover)]:inline">✦ Hover to bring a photo forward · click to open it ✦</span>
          <span className="[@media(hover:hover)]:hidden">✦ Tap a photo to open it ✦</span>
        </p>
        <Lightbox images={GALLERY_PHOTOS} index={photo} onChange={setPhoto} label="Gallery photo" />
      </section>

      <div aria-hidden="true" className="relative w-full h-24 -mt-16 opacity-10 pointer-events-none hidden md:flex justify-end">
        <Image width={400} height={160} src="/home/meet the people shape.png" alt="" className="h-full w-auto object-contain" />
      </div>
    </div>
  );
}
