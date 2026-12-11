import type { Metadata } from "next";
import Station from "@/app/world/Station";
import Reveal from "@/app/ui/Reveal";
import { clubTimeline } from "@/app/lib/timeline";
import { FAQ, VALUES } from "./milestones";

export const metadata: Metadata = {
  title: "About",
  description: "The story of the Maths N Tech Club, NIT Durgapur, since 2004: our mission, vision and values, and answers to common questions.",
};

const STORY = [
  "We, Maths N Tech Club are the official knowledge club of National Institute of Technology, Durgapur. Back in 2004, when the Regional Engineering College Durgapur got the status of an Institute of National Importance and was renamed as the National Institute of Technology Durgapur, Maths N Tech Club was formed.",
  "Our club was set up with the aim of creating a platform that helps in stimulating passion for mathematics and interest in the technology of today’s world. At Maths N Tech Club, we understand the importance of analytical reasoning and rational thinking. Hence, we organise a plethora of events throughout the year that aims at reinvigorating the seemingly dormant passion for mathematics and the thirst for knowledge about today’s technology.",
  "It is our continuous goal to try our best to deliver knowledge about recent technical enhancements through the various workshops that we conduct around the year. Our attempts also aim to kindle analytical reasoning and logical aptitude in the brain though various fun events and experiences.",
];

export default function AboutPage() {
  const marks = clubTimeline().filter((m) => m.notes.length > 0);
  return (
    <>
      <Station id="archive" />

      <section className="stage wrap flex flex-col justify-end pb-[10svh] pt-[calc(var(--hud-h)+3rem)]">
        <div className="enter">
          <p className="kicker">Station 03 · The Archive</p>
          <h1 className="display-xl mt-6">
            Since <span className="holo">2004</span>
          </h1>
          <p className="lede mt-8 max-w-2xl">One ring for every year of the club. Scroll to fly through them, from the founding to today.</p>
        </div>
      </section>

      <section className="section wrap grid gap-6 md:grid-cols-3" aria-label="Mission, vision and values">
        {VALUES.map((v, i) => (
          <Reveal key={v.title} className="panel p-8" delay={i * 90}>
            <span className="display-l block leading-none" style={{ color: v.tone }} aria-hidden="true">
              {v.glyph}
            </span>
            <h2 className="kicker mt-6">{v.title}</h2>
            <p className="mt-4 text-lg">{v.text}</p>
          </Reveal>
        ))}
      </section>

      <section className="section wrap" aria-labelledby="story">
        <Reveal>
          <h2 id="story" className="kicker">
            Our story
          </h2>
        </Reveal>
        <div className="mt-8 grid gap-8 max-w-4xl">
          {STORY.map((p, i) => (
            <Reveal key={i} as="p" className={i === 0 ? "text-xl md:text-2xl leading-relaxed" : "lede"} delay={i * 60}>
              {p}
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section wrap" aria-labelledby="timeline">
        <Reveal>
          <h2 id="timeline" className="kicker">
            Timeline
          </h2>
        </Reveal>
        <ol className="mt-10 relative border-l border-[var(--line-strong)] ml-2">
          {marks.map((m, i) => (
            <Reveal as="li" key={m.year} className="relative pl-8 md:pl-12 pb-14 last:pb-0" delay={Math.min(i, 4) * 60}>
              <span className="absolute -left-[7px] top-3 w-[13px] h-[13px] rounded-full bg-[var(--ink)] border-2 border-[var(--cyan)]" aria-hidden="true" />
              <p className="display-l stroke-text leading-none">{m.year}</p>
              <ul className="mt-4 grid gap-1">
                {m.notes.map((n) => (
                  <li key={n} className="muted">
                    <span className="text-[var(--cyan)] mono mr-2">›</span>
                    {n}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="section wrap grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-10" aria-labelledby="faq">
        <Reveal>
          <p className="kicker">Questions</p>
          <h2 id="faq" className="display-l mt-6">
            Frequently asked
          </h2>
        </Reveal>
        <div className="grid gap-3">
          {FAQ.map((f, i) => (
            <Reveal key={f.q} delay={i * 60}>
              <details className="panel group">
                <summary className="flex items-center justify-between gap-6 p-6 cursor-pointer list-none font-semibold text-lg">
                  {f.q}
                  <span className="mono text-[var(--cyan)] transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="px-6 pb-6 -mt-1 muted">{f.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
