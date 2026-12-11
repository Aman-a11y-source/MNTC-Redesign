import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Station from "@/app/world/Station";
import Reveal from "@/app/ui/Reveal";
import { CATEGORY_META, formatDate, getAdjacent, getRelated } from "@/app/lib/events";
import { eventsList, getEvent } from "../eventsData";
import Actions from "./Actions";

type Params = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return eventsList.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const event = getEvent((await params).id);
  if (!event) return {};
  const description = event.description.split("\n")[0];
  return {
    title: event.title,
    description,
    openGraph: { title: `${event.title} | MNTC`, description }, // image: ./opengraph-image.tsx
  };
}

export default async function EventPage({ params }: Params) {
  const e = getEvent((await params).id);
  if (!e) notFound();
  const meta = CATEGORY_META[e.category];
  const { prev, next } = getAdjacent(eventsList, e.id);
  const related = getRelated(eventsList, e.id, 3);
  const facts = [
    { k: "Date", v: formatDate(e) },
    e.time && { k: "Time", v: e.time },
    e.venue && { k: "Venue", v: e.venue },
    { k: "Category", v: meta.heading },
  ].filter(Boolean) as { k: string; v: string }[];

  return (
    <>
      <Station id="closeup" params={{ id: e.id }} />

      <section className="wrap pt-[calc(var(--hud-h)+2rem)] min-h-svh grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-10 items-center pb-16">
        {/* left: the 3D poster floats here; the 2D world shows the image */}
        <div className="lg:min-h-[70svh] flex items-center justify-center">
          <div className="only-2d relative w-full max-w-md aspect-[3/4] panel overflow-hidden">
            <Image src={e.image} alt={`${e.title} poster`} fill sizes="(min-width: 1024px) 40vw, 90vw" className="object-cover" priority />
          </div>
          <div className="only-3d h-[46svh] lg:hidden" aria-hidden="true" />
        </div>

        <div className="enter" style={{ ["--chip" as string]: meta.tone }}>
          <Link href="/events" className="mono text-xs tracking-[0.25em] uppercase text-[var(--muted)] hover:text-[var(--cyan)]">
            ← Event Galaxy
          </Link>
          <div className="mt-8 flex items-center gap-3">
            <span className="chip" aria-pressed="true">
              {meta.short}
            </span>
            <span className="mono text-xs tracking-[0.2em] uppercase text-[var(--faint)]">{meta.eyebrow}</span>
          </div>
          <h1 className="display-l mt-6">{e.title}</h1>
          <dl className="mt-8 grid sm:grid-cols-2 gap-px bg-[var(--line)] border border-[var(--line)]">
            {facts.map((f) => (
              <div key={f.k} className="bg-[var(--ink)]/80 backdrop-blur px-5 py-4">
                <dt className="mono text-[0.68rem] tracking-[0.22em] uppercase text-[var(--faint)]">{f.k}</dt>
                <dd className="mt-1 font-semibold">{f.v}</dd>
              </div>
            ))}
          </dl>
          <div className="panel p-6 md:p-8 mt-6">
            {e.description.split("\n").map((para, i) => (
              <p key={i} className={`muted ${i ? "mt-4" : ""}`}>
                {para}
              </p>
            ))}
          </div>
          <div className="mt-8">
            <Actions e={e} />
          </div>
        </div>
      </section>

      <nav aria-label="More events" className="wrap grid sm:grid-cols-2 gap-4">
        {prev && (
          <Link href={`/events/${prev.id}`} className="panel p-6 group" data-cursor="Previous event">
            <span className="mono text-xs tracking-[0.25em] uppercase text-[var(--faint)]">← Previous</span>
            <span className="display-s block mt-3 group-hover:text-[var(--cyan)] transition-colors">{prev.title}</span>
          </Link>
        )}
        {next && (
          <Link href={`/events/${next.id}`} className="panel p-6 group sm:text-right sm:col-start-2" data-cursor="Next event">
            <span className="mono text-xs tracking-[0.25em] uppercase text-[var(--faint)]">Next →</span>
            <span className="display-s block mt-3 group-hover:text-[var(--cyan)] transition-colors">{next.title}</span>
          </Link>
        )}
      </nav>

      {related.length > 0 && (
        <section className="section wrap" aria-labelledby="related">
          <Reveal>
            <h2 id="related" className="kicker">
              Nearby in the galaxy
            </h2>
          </Reveal>
          <ul className="mt-8 grid sm:grid-cols-3 gap-4">
            {related.map((r, i) => (
              <Reveal as="li" key={r.id} delay={i * 80}>
                <Link href={`/events/${r.id}`} className="panel block group overflow-hidden" data-cursor="Open event">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image src={r.image} alt="" fill sizes="(min-width: 640px) 30vw, 90vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  </div>
                  <div className="p-5">
                    <p className="mono text-xs text-[var(--cyan)] tracking-[0.1em]">{formatDate(r)}</p>
                    <p className="display-s mt-2 group-hover:text-[var(--cyan)] transition-colors">{r.title}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
