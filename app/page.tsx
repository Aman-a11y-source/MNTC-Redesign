import Link from "next/link";
import Station from "./world/Station";
import Reveal from "./ui/Reveal";
import Decode from "./ui/Decode";
import PageHero from "./ui/PageHero";
import SectionHead from "./ui/SectionHead";
import Latest from "./_origin/Latest";
import Featured from "./_origin/Featured";
import Moments from "./_origin/Moments";
import { FEATURED_EVENT_IDS, eventsList } from "./events/eventsData";
import { teamGroups } from "./team/teamData";
import { getSiteStats } from "./lib/stats";
import { ANVESHAN_EDITION } from "./anveshan/contents";

const PILLARS = [
  {
    word: "Maths",
    title: "Mathematics & logic",
    text: "At our core, we explore the deep beauty of mathematics. From statistical modeling and game theory to complex quantitative ciphers and logical analysis, we cultivate the skills required to unlock numerical secrets.",
  },
  {
    word: "Tech",
    title: "Software & technology",
    text: "We merge code with logic. By constructing digital tools, exploring data structures and algorithms, building modern web interfaces, and diving into cloud solutions, we pave the way for technical excellence.",
  },
  {
    word: "Design",
    title: "Design & Media",
    text: "Creativity is our lens. We design vector assets, render motion graphics, compose visual identities, and compile stories to establish a compelling brand presence for our club in all verticals.",
  },
];

export default function HomePage() {
  const stats = getSiteStats(eventsList, teamGroups, ANVESHAN_EDITION);
  const featured = FEATURED_EVENT_IDS.map((id) => eventsList.find((e) => e.id === id)).filter((e) => !!e);
  return (
    <>
      <Station id="origin" />

      <PageHero
        eyebrow="Beyond Infinity"
        title={
          <>
            Maths N Tech <span className="holo">Club</span>
          </>
        }
        lede="The official knowledge club of National Institute of Technology, Durgapur."
        actions={
          <>
            <Link href="/events" className="btn btn--solid">
              Explore Events <span aria-hidden="true">→</span>
            </Link>
            <Link href="/anveshan#read" className="btn btn--violet">
              Read Anveshan
            </Link>
          </>
        }
        hint="Scroll to explore · click the shape to change it"
      />

      <section className="wrap" aria-label="MNTC in numbers">
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--line)] border border-[var(--line)]">
          {stats.map((s, i) => (
            <Reveal key={s.label} className="bg-[var(--ink)]/80 backdrop-blur pad" delay={i * 80}>
              <dt className="mono text-xs tracking-[0.2em] uppercase text-[var(--muted)]">{s.label}</dt>
              <dd className="display-l mt-4 text-[var(--cyan)]">
                <Decode text={`${s.value}${s.suffix}`} />
              </dd>
            </Reveal>
          ))}
        </dl>
      </section>

      <section className="section wrap" data-dim>
        <SectionHead
          eyebrow="About The Club"
          title="Who are We?"
          text="We are the official knowledge club of National Institute of Technology, Durgapur. Established in 2004, the aim of our club is to create a platform that encourages one to stimulate their love and passion for mathematics in this world of technology. It is our goal to fabricate the perfect balance of Maths and Technology by hosting various events, webinars and workshops that inspire one to explore new fields and innovations."
        />
        <Reveal className="mt-10">
          <Link href="/about" className="btn">
            Know More About Us
          </Link>
        </Reveal>
      </section>

      <section className="section wrap pt-0!" data-dim>
        <SectionHead
          eyebrow="The Family"
          title="Meet the people making it happen"
          text="Be it the smallest achievements or the largest accomplishments, it requires the support and dedication of every member of the team. All our endeavours are nothing but a display of the united attempts of our zestful squad. Meet the MNTC family, the dynamic gang behind it all."
        />
        <Reveal className="mt-10">
          <Link href="/team" className="btn btn--violet">
            Meet the Team
          </Link>
        </Reveal>
      </section>

      {/* The three pillars: the matching 3D monoliths fly past beside each one. */}
      {PILLARS.map((p, i) => (
        <section key={p.word} data-p={[0.27, 0.4, 0.53][i]} className={`stage wrap flex items-center ${i % 2 ? "justify-start" : "justify-end"}`}>
          <Reveal className="panel pad max-w-xl">
            <p className="display-l stroke-text">{p.word}</p>
            <h2 className="display-m mt-6">{p.title}</h2>
            <p className="muted mt-4">{p.text}</p>
          </Reveal>
        </section>
      ))}

      <section className="section wrap" data-dim>
        <SectionHead eyebrow="What’s new" title="Latest from MNTC" />
        <Reveal className="mt-12">
          <Latest events={eventsList} />
        </Reveal>
      </section>

      <section className="section wrap pt-0!" data-dim>
        <SectionHead eyebrow="Our Brand" title="Major Club Events" />
        <Featured events={featured} />
      </section>

      {/* The gallery photos spiral around the camera here in 3D. */}
      <section className="section wrap min-h-[150svh]" data-p={0.8}>
        <SectionHead
          eyebrow="Memories"
          title="Club Gallery"
          text={
            <>
              Real moments, real people.<span className="only-3d"> Click a photo to open it.</span>
            </>
          }
        />
        <Moments />
      </section>
    </>
  );
}
