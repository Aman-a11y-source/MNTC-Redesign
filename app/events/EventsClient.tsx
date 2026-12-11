"use client";

import React, { Suspense, useMemo, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import ScrollReveal from "@/app/components/ScrollReveal";
import TransitionLink from "@/app/components/TransitionLink";
import { useNow } from "@/app/hooks/useNow";
import {
  type EventItem,
  type EventCategory,
  CATEGORY_META,
  CATEGORY_ORDER,
  formatDate,
  eventYear,
  isUpcoming,
  sortByDateDesc,
} from "@/app/lib/events";

const toneStyle = (tone: string) => ({ "--tone": tone }) as React.CSSProperties;

function EventCard({ item, index, upcoming }: { item: EventItem; index: number; upcoming?: boolean }) {
  const meta = CATEGORY_META[item.category];
  return (
    <TransitionLink
      href={`/events/${item.id}`}
      aria-label={`${item.title} – details`}
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
      className={`event-card animate-card-in glass-panel group p-4 sm:p-6 flex flex-row items-center gap-4 sm:gap-6 w-full h-full min-h-[200px] sm:min-h-[230px] border transition-all duration-300 hover:-translate-y-1 cursor-target ${meta.glow}`}
    >
      <div className="relative w-28 sm:w-36 aspect-square flex-shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-black/40">
        <Image
          fill
          src={item.image}
          alt=""
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 112px, 144px"
          loading={index < 2 ? "eager" : undefined}
        />
      </div>

      <div className="flex-1 flex flex-col h-full min-w-0 gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="eyebrow eyebrow--sm" style={toneStyle(meta.tone)}>
            {item.category}
          </span>
          {upcoming && (
            <span className="eyebrow eyebrow--sm tone-purple">
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" aria-hidden="true" />
              Upcoming
            </span>
          )}
        </div>
        <h3 className="text-xl sm:text-2xl font-bold font-space-grotesk tracking-tight text-white line-clamp-2 sm:line-clamp-1">
          {item.title}
        </h3>
        <p className="text-sm sm:text-base font-semibold tracking-wider text-[#00FFDF]">{formatDate(item)}</p>
        <p className="text-gray-300 text-base sm:text-lg leading-snug line-clamp-2">{item.description}</p>
        <span className="mt-auto inline-flex items-center gap-1 text-base sm:text-lg font-bold tracking-wider text-[#00FFDF] group-hover:underline">
          {upcoming && item.registerUrl ? "Details & Register" : "Learn More"}
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">&rarr;</span>
        </span>
      </div>
    </TransitionLink>
  );
}

function SectionHeading({ id, eyebrow, title, tone }: { id: string; eyebrow: string; title: string; tone: string }) {
  return (
    <div className="mb-6 sm:mb-8 border-l-4 pl-4" style={{ borderColor: tone }}>
      <span className="eyebrow eyebrow--sm" style={toneStyle(tone)}>
        {eyebrow}
      </span>
      <h2 id={id} className="section-title mt-3">
        {title}
      </h2>
    </div>
  );
}

function EventsBrowser({ events }: { events: EventItem[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const now = useNow();

  const cat = (params.get("cat") as EventCategory | null) ?? null;
  const activeCat = cat && Object.hasOwn(CATEGORY_META, cat) ? cat : null;
  // The box keeps its own text (so fast typing never loses a letter); the URL follows it.
  const [query, setQuery] = useState(() => params.get("q") ?? "");

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const counts = useMemo(() => {
    const c = {} as Record<EventCategory, number>;
    CATEGORY_ORDER.forEach((k) => (c[k] = events.filter((e) => e.category === k).length));
    return c;
  }, [events]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortByDateDesc(
      events.filter(
        (e) =>
          (!activeCat || e.category === activeCat) &&
          (!q || e.title.toLowerCase().includes(q) || e.description.toLowerCase().includes(q))
      )
    );
  }, [events, activeCat, query]);

  const upcoming = now ? filtered.filter((e) => isUpcoming(e, now)).reverse() : [];
  const past = filtered.filter((e) => !upcoming.includes(e));
  const years = [...new Set(past.map(eventYear))];

  const chip = (active: boolean) =>
    `px-4 py-2 rounded-full text-sm sm:text-base font-bold tracking-wider uppercase border transition-all duration-300 cursor-target ${
      active
        ? "bg-[#7C3AED] border-[#7C3AED] text-white shadow-[0_0_15px_rgba(124,58,237,0.4)]"
        : "bg-[#0e0d19]/80 border-white/5 text-gray-400 hover:text-white hover:border-white/20"
    }`;

  let cardIndex = 0;

  return (
    <div className="container-site flex flex-col gap-14 sm:gap-20">
      {/* Filters */}
      <div className="flex flex-col items-center gap-5">
        <div role="group" aria-label="Filter by category" className="flex flex-wrap justify-center gap-2 sm:gap-3">
          <button type="button" aria-pressed={!activeCat} className={chip(!activeCat)} onClick={() => setParam("cat", null)}>
            All <span className="opacity-60">{events.length}</span>
          </button>
          {CATEGORY_ORDER.map((k) => (
            <button key={k} type="button" aria-pressed={activeCat === k} className={chip(activeCat === k)} onClick={() => setParam("cat", activeCat === k ? null : k)}>
              {CATEGORY_META[k].short}{" "}
              <span className="opacity-60">{counts[k]}</span>
            </button>
          ))}
        </div>
        <label className="relative w-full max-w-md">
          <span className="sr-only">Search events</span>
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setParam("q", e.target.value || null);
            }}
            placeholder="Search events…"
            className="w-full rounded-full bg-[#0e0d19]/80 border border-white/10 focus:border-[#00FFDF]/60 outline-none pl-12 pr-5 py-3 text-base sm:text-lg text-white placeholder:text-gray-500 transition-colors"
          />
        </label>
        <p className="text-sm text-gray-400" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "event" : "events"}
          {activeCat || query ? " found" : ""}
        </p>
      </div>

      {upcoming.length > 0 && (
        <section aria-labelledby="sec-upcoming">
          <SectionHeading id="sec-upcoming" eyebrow="Mark your calendar" title="Upcoming Events" tone="#7C3AED" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {upcoming.map((item) => (
              <EventCard key={item.id} item={item} index={cardIndex++} upcoming />
            ))}
          </div>
        </section>
      )}

      {years.map((year) => {
        const items = past.filter((e) => eventYear(e) === year);
        return (
          <section key={year} aria-labelledby={`sec-${year}`}>
            <SectionHeading id={`sec-${year}`} eyebrow={`${items.length} ${items.length === 1 ? "event" : "events"}`} title={String(year)} tone="#00FFDF" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {items.map((item) => (
                <EventCard key={item.id} item={item} index={cardIndex++} />
              ))}
            </div>
          </section>
        );
      })}

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <p className="body-copy text-gray-400">No events match your search.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              router.replace(pathname, { scroll: false });
            }}
            className="mt-6 btn-neon tone-cyan cursor-target"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

export default function Events({ events }: { events: EventItem[] }) {
  return (
    <div className="page-shell">
      <div className="ambient-blob ambient-blob--purple ambient-blob--pulse top-10 right-10 w-96 h-96" />
      <div className="ambient-blob ambient-blob--cyan bottom-10 left-10 w-80 h-80" />

      <header className="page-header">
        <ScrollReveal as="h1" baseRotation={3} blurStrength={6} textClassName="page-title">
          Events Calendar
        </ScrollReveal>
        <div className="title-bar" />
      </header>

      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <EventsBrowser events={events} />
      </Suspense>
    </div>
  );
}
