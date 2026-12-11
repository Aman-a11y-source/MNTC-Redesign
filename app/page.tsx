import Link from "next/link";
import Station from "./world/Station";
import Reveal from "./ui/Reveal";
import Decode from "./ui/Decode";
import Latest from "./_origin/Latest";
import Moments from "./_origin/Moments";
import { eventsList } from "./events/eventsData";
import { teamGroups } from "./team/teamData";
import { getSiteStats } from "./lib/stats";
import { ANVESHAN_EDITION } from "./anveshan/contents";

const PILLARS = [
  {
    n: "01",
    word: "Maths",
    title: "Mathematics & logic",
    text: "At our core, we explore the deep beauty of mathematics. From statistical modeling and game theory to complex quantitative ciphers and logical analysis, we cultivate the skills required to unlock numerical secrets.",
  },
  {
    n: "02",
    word: "Tech",
    title: "Software & technology",
    text: "We merge code with logic. By constructing digital tools, exploring data structures and algorithms, building modern web interfaces, and diving into cloud solutions, we pave the way for technical excellence.",
  },
  {
    n: "03",
    word: "Design",
    title: "Design & media",
    text: "Creativity is our lens. We design vector assets, render motion graphics, compose visual identities, and compile stories to establish a compelling brand presence for our club in all verticals.",
  },
];

export default function OriginPage() {
  const stats = getSiteStats(eventsList, teamGroups, ANVESHAN_EDITION);
  return (
    <>
      <Station id="origin" />

      {/* ── Hero ── */}
      <section className="stage wrap flex flex-col justify-end pb-[12svh] pt-[calc(var(--hud-h)+4rem)]">
        <div className="enter">
          <p className="kicker">Station 00 · Origin · NIT Durgapur</p>
          <h1 className="display-xl mt-6">
            <span className="holo block">Maths</span>
            <span className="block">
              N Tech <span className="stroke-text">Club</span>
            </span>
          </h1>
          <div className="mt-10 grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <p className="lede max-w-xl">
              Beyond infinity. The official knowledge club of NIT Durgapur, where mathematics, code and design collide. Since 2004.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/events" className="btn btn--solid">
                Enter the Event Galaxy <span aria-hidden="true">→</span>
              </Link>
              <Link href="/anveshan" className="btn btn--violet">
                Open Anveshan
              </Link>
            </div>
          </div>
          <p className="mono mt-14 text-xs tracking-[0.25em] uppercase text-[var(--faint)] flex flex-wrap gap-x-8 gap-y-2">
            <span>↓ Scroll to fly</span>
            <span className="only-3d">◎ Click the core to morph it</span>
          </p>
        </div>
      </section>

      {/* ── Who we are ── */}
      <section className="section wrap">
        <Reveal>
          <p className="kicker">Transmission 01 · Who we are</p>
        </Reveal>
        <Reveal as="p" className="mt-8 max-w-4xl font-[family-name:var(--font-display)] font-semibold text-[clamp(1.5rem,0.9rem+2vw,2.75rem)] leading-[1.25] tracking-[-0.01em]" delay={100}>
          We are the official knowledge club of <span className="text-[var(--cyan)]">NIT Durgapur</span>. Since 2004 we have built a platform for a love of
          mathematics in a world of technology, finding the perfect balance of{" "}
          <span className="text-[var(--lilac)]">Maths and Tech</span> through events, webinars and workshops.
        </Reveal>
        <Reveal className="mt-10" delay={200}>
          <Link href="/about" className="btn">
            Read the archive →
          </Link>
        </Reveal>
      </section>

      {/* ── Pillars (the monoliths fly past in 3D) ── */}
      {PILLARS.map((p, i) => (
        <section key={p.n} className={`stage wrap flex items-center ${i % 2 ? "justify-start" : "justify-end"}`}>
          <Reveal className="panel p-8 md:p-12 max-w-xl">
            <p className="kicker">Pillar {p.n}</p>
            <p className="display-l mt-5 stroke-text">{p.word}</p>
            <h2 className="display-s mt-6">{p.title}</h2>
            <p className="muted mt-4">{p.text}</p>
          </Reveal>
        </section>
      ))}

      {/* ── Numbers ── */}
      <section className="section wrap" aria-labelledby="numbers">
        <Reveal>
          <p className="kicker" id="numbers">
            Transmission 02 · By the numbers
          </p>
        </Reveal>
        <dl className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--line)] border border-[var(--line)]">
          {stats.map((s, i) => (
            <Reveal key={s.label} className="bg-[var(--ink)]/80 backdrop-blur p-6 md:p-10" delay={i * 80}>
              <dt className="mono text-xs tracking-[0.2em] uppercase text-[var(--muted)]">{s.label}</dt>
              <dd className="display-l mt-4 text-[var(--cyan)]">
                <Decode text={`${s.value}${s.suffix}`} />
              </dd>
            </Reveal>
          ))}
        </dl>
      </section>

      {/* ── Latest event ── */}
      <section className="section wrap pt-0!">
        <Reveal>
          <p className="kicker">Transmission 03 · Latest signal</p>
        </Reveal>
        <Reveal className="mt-10" delay={100}>
          <Latest events={eventsList} />
        </Reveal>
      </section>

      {/* ── Moments (photo helix) ── */}
      <section className="section wrap min-h-[150svh]">
        <Reveal className="max-w-xl">
          <p className="kicker">Transmission 04 · Moments in orbit</p>
          <h2 className="display-l mt-6">Moments</h2>
          <p className="muted mt-5">
            Fests, farewells and late-night workshops.<span className="only-3d"> The photos orbit around you as you fly: click any of them to open it.</span>
          </p>
        </Reveal>
        <Moments />
      </section>

      {/* ── Next stations ── */}
      <section className="section wrap grid md:grid-cols-2 gap-6">
        <Reveal>
          <Link href="/team" className="panel block p-8 md:p-12 h-full group" data-cursor="Meet the crew">
            <p className="kicker">Station 04</p>
            <h2 className="display-m mt-6 group-hover:text-[var(--cyan)] transition-colors">The Constellation</h2>
            <p className="muted mt-4">
              Be it the smallest achievements or the grandest events, meet the dynamic gang behind it all: every member, every year.
            </p>
            <span className="mono inline-block mt-8 text-xs tracking-[0.25em] uppercase text-[var(--cyan)]">Meet the team →</span>
          </Link>
        </Reveal>
        <Reveal delay={120}>
          <Link href="/anveshan" className="panel panel--violet block p-8 md:p-12 h-full group" data-cursor="Open the magazine">
            <p className="kicker">Station 02</p>
            <h2 className="display-m mt-6 group-hover:text-[var(--lilac)] transition-colors">The Library</h2>
            <p className="muted mt-4">
              Anveshan Edition {ANVESHAN_EDITION}, our tech magazine: articles, innovations and puzzles, as a book you can turn page by page.
            </p>
            <span className="mono inline-block mt-8 text-xs tracking-[0.25em] uppercase text-[var(--lilac)]">Read Anveshan →</span>
          </Link>
        </Reveal>
      </section>
    </>
  );
}
