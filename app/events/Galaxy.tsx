"use client";

/**
 * The events page controls and list. Category chips, search and the galaxy/timeline toggle
 * drive both the HTML list and the 3D galaxy (through station params) and live in the URL
 * (?cat=&q=&view=) so a filtered view can be shared.
 */

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import Station from "@/app/world/Station";
import { useNow } from "@/app/hooks/useNow";
import { CATEGORY_META, CATEGORY_ORDER, eventYear, formatDate, isUpcoming, sortByDateDesc, type EventCategory, type EventItem } from "@/app/lib/events";
import { matchesEvent, type EventView } from "@/app/lib/eventFilter";

type Cat = EventCategory | "all";
const isCat = (v: string | null): v is EventCategory => !!v && v in CATEGORY_META;

function Card({ e, live }: { e: EventItem; live: boolean }) {
  const meta = CATEGORY_META[e.category];
  return (
    <li>
      <Link
        href={`/events/${e.id}`}
        className="panel group grid grid-cols-[96px_minmax(0,1fr)] sm:grid-cols-[150px_minmax(0,1fr)] gap-5 p-3 sm:p-4 h-full"
        data-cursor="Open event"
        style={{ ["--chip" as string]: meta.tone }}
      >
        <div className="relative aspect-[3/4] overflow-hidden">
          <Image src={e.image} alt="" fill sizes="150px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
        </div>
        <div className="flex flex-col py-1 pr-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip-dot" aria-hidden="true" />
            <span className="mono text-[0.68rem] tracking-[0.2em] uppercase text-[var(--muted)]">{meta.short}</span>
            {live && <span className="mono text-[0.68rem] tracking-[0.2em] uppercase text-[var(--warm)]">● Upcoming</span>}
          </div>
          <h3 className="display-s mt-3 group-hover:text-[var(--cyan)] transition-colors">{e.title}</h3>
          <p className="mono text-xs text-[var(--cyan)] mt-2 tracking-[0.1em]">{formatDate(e)}</p>
          <p className="muted text-sm mt-3 line-clamp-2 hidden sm:block">{e.description}</p>
          <span className="mono mt-auto pt-3 text-[0.68rem] tracking-[0.25em] uppercase text-[var(--faint)] group-hover:text-[var(--cyan)]">Coordinates →</span>
        </div>
      </Link>
    </li>
  );
}

export default function GalaxyPage({ events }: { events: EventItem[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const now = useNow();
  const catParam = search.get("cat");
  const cat: Cat = isCat(catParam) ? catParam : "all";
  const view: EventView = search.get("view") === "timeline" ? "timeline" : "galaxy";
  const [q, setQ] = useState(search.get("q") ?? "");

  const update = (next: { cat?: Cat; q?: string; view?: EventView }) => {
    const p = new URLSearchParams(search.toString());
    const set = (k: string, v: string | undefined, empty: string) => (v && v !== empty ? p.set(k, v) : p.delete(k));
    if (next.cat !== undefined) set("cat", next.cat, "all");
    if (next.q !== undefined) set("q", next.q.trim(), "");
    if (next.view !== undefined) set("view", next.view, "galaxy");
    const s = p.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  };

  const results = useMemo(() => sortByDateDesc(events.filter((e) => matchesEvent(e, cat, q))), [events, cat, q]);
  const upcoming = now ? results.filter((e) => isUpcoming(e, now)) : [];
  const past = results.filter((e) => !upcoming.includes(e));
  const years = [...new Set(past.map(eventYear))];
  const counts = useMemo(() => Object.fromEntries(CATEGORY_ORDER.map((c) => [c, events.filter((e) => e.category === c).length])), [events]);

  return (
    <>
      <Station id="galaxy" params={{ cat, q, view }} />

      <section className="wrap pt-[calc(var(--hud-h)+3.5rem)] enter">
        <p className="kicker">Station 01 · Event Galaxy</p>
        <h1 className="display-xl mt-6">
          Event <span className="holo">Galaxy</span>
        </h1>
        <p className="lede mt-8 max-w-2xl">
          {events.length} events in orbit: flagship Aarohan events, workshops, market simulations, hackathons and fun challenges. Each arm of the galaxy is a category.
        </p>
      </section>

      {/* Controls */}
      <div className="sticky top-[var(--hud-h)] z-10 mt-10">
        <div className="wrap">
          <div className="panel p-4 md:p-5 flex flex-col lg:flex-row lg:items-center gap-4" data-ui>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              <button type="button" className="chip" aria-pressed={cat === "all"} onClick={() => update({ cat: "all" })}>
                All <span className="opacity-60">{events.length}</span>
              </button>
              {CATEGORY_ORDER.map((c) => (
                <button
                  key={c}
                  type="button"
                  className="chip"
                  aria-pressed={cat === c}
                  onClick={() => update({ cat: cat === c ? "all" : c })}
                  style={{ ["--chip" as string]: CATEGORY_META[c].tone }}
                >
                  <span className="chip-dot" aria-hidden="true" />
                  {CATEGORY_META[c].short} <span className="opacity-60">{counts[c]}</span>
                </button>
              ))}
            </div>
            <label className="field lg:ml-auto lg:w-72">
              <span className="sr-only">Search events</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="text-[var(--faint)]">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="search"
                value={q}
                placeholder="Search events…"
                onChange={(e) => {
                  setQ(e.target.value);
                  update({ q: e.target.value });
                }}
              />
            </label>
            <div className="only-3d flex gap-2" role="group" aria-label="Galaxy view">
              {(["galaxy", "timeline"] as const).map((v) => (
                <button key={v} type="button" className="chip" aria-pressed={view === v} onClick={() => update({ view: v })}>
                  {v === "galaxy" ? "◎ Galaxy" : "⟶ Timeline"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* The 3D galaxy fills this space */}
      <div className="stage only-3d" aria-hidden="true">
        <p className="wrap mono absolute bottom-10 inset-x-0 text-xs tracking-[0.25em] uppercase text-[var(--faint)]">
          Hover a poster · click to fly in · scroll for the full list ↓
        </p>
      </div>

      {/* List */}
      <section className="wrap pb-10 pt-16" aria-live="polite">
        <p className="mono text-xs tracking-[0.2em] uppercase text-[var(--muted)]">
          {results.length} {results.length === 1 ? "event" : "events"} found
        </p>
        {results.length === 0 && (
          <div className="panel p-10 mt-8 text-center">
            <p className="display-s">No signal.</p>
            <p className="muted mt-3">Nothing matches that search.</p>
            <button type="button" className="btn mt-6" onClick={() => (setQ(""), update({ cat: "all", q: "" }))}>
              Reset filters
            </button>
          </div>
        )}
        {upcoming.length > 0 && (
          <div className="mt-10">
            <h2 className="kicker text-[var(--warm)]!">Upcoming</h2>
            <ul className="mt-6 grid md:grid-cols-2 gap-4">
              {upcoming.map((e) => (
                <Card key={e.id} e={e} live />
              ))}
            </ul>
          </div>
        )}
        {years.map((y) => (
          <div key={y} className="mt-14">
            <h2 className="flex items-baseline gap-4">
              <span className="display-l stroke-text">{y}</span>
              <span className="h-px flex-1 bg-[var(--line)]" />
            </h2>
            <ul className="mt-6 grid md:grid-cols-2 gap-4">
              {past
                .filter((e) => eventYear(e) === y)
                .map((e) => (
                  <Card key={e.id} e={e} live={false} />
                ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
