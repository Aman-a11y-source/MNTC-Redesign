import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import React from "react";
import { getAdjacent, getRelated, formatDate, CATEGORY_META, type EventItem } from "@/app/lib/events";
import { eventsList, getEvent } from "../eventsData";
import EventActions from "../EventActions";
import ScrollReveal from "@/app/components/ScrollReveal";
import TransitionLink from "@/app/components/TransitionLink";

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

export default async function EventDetailPage({ params }: Params) {
  const event = getEvent((await params).id);
  if (!event) notFound();

  const meta = CATEGORY_META[event.category];

  return (
    <div className="page-shell">
      <div className="ambient-blob ambient-blob--purple ambient-blob--pulse top-20 right-10 w-96 h-96" />
      <div className="ambient-blob ambient-blob--cyan bottom-20 left-10 w-96 h-96" />

      <div className="container-site pt-8 md:pt-12">
        <TransitionLink
          href="/events"
          className="inline-flex items-center gap-2 text-lg sm:text-xl font-bold tracking-wider text-gray-400 hover:text-[#00FFDF] transition-colors duration-300 mb-8 cursor-target group"
        >
          <span aria-hidden="true" className="text-2xl transition-transform group-hover:-translate-x-1">&larr;</span>
          <span>Back to Events</span>
        </TransitionLink>

        <div className="mb-10">
          <ScrollReveal as="h1" baseRotation={2} blurStrength={6} textClassName="page-title">
            {event.title}
          </ScrollReveal>
        </div>

        <div className="flex flex-col lg:flex-row gap-10 lg:gap-14 items-start">
          {/* Poster */}
          <div className="w-full lg:w-1/2 flex justify-center">
            <div className="relative w-full max-w-md aspect-[3/4] rounded-3xl border-2 border-[#00FFDF] p-2 bg-[#0c0b14] shadow-[0_0_35px_rgba(0,255,223,0.25)] group overflow-hidden">
              <div className="relative w-full h-full rounded-2xl overflow-hidden bg-black/50">
                <Image
                  fill
                  src={event.image}
                  alt={`${event.title} poster`}
                  className="object-contain transition-transform duration-700 group-hover:scale-105"
                  preload
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="w-full lg:w-1/2 flex flex-col">
            <span className="eyebrow self-start mb-4" style={{ "--tone": meta.tone } as React.CSSProperties}>
              {event.category}
            </span>

            <dl className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-x-6 gap-y-2 mb-8 text-lg sm:text-xl">
              <dt className="text-gray-400 uppercase tracking-widest text-sm sm:text-base self-center">Date</dt>
              <dd className="font-bold text-[#00FFDF]">{formatDate(event)}</dd>
              {event.time && (
                <>
                  <dt className="text-gray-400 uppercase tracking-widest text-sm sm:text-base self-center">Time</dt>
                  <dd className="font-bold text-white">{event.time}</dd>
                </>
              )}
              <dt className="text-gray-400 uppercase tracking-widest text-sm sm:text-base self-center">Venue</dt>
              <dd className="font-bold text-white">{event.venue ?? "NIT Durgapur"}</dd>
            </dl>

            <div className="body-copy whitespace-pre-line mb-10">{event.description}</div>

            <EventActions event={event} />
          </div>
        </div>

        <EventFooterNav event={event} />
      </div>
    </div>
  );
}

function MiniCard({ e, label }: { e: EventItem; label?: string }) {
  return (
    <TransitionLink
      href={`/events/${e.id}`}
      className="glass-panel group flex items-center gap-4 p-4 border border-white/5 hover:border-[#00FFDF]/40 transition-all duration-300 hover:-translate-y-1 cursor-target"
    >
      <div className="relative w-20 h-20 flex-shrink-0 overflow-hidden rounded-xl border border-white/10">
        <Image fill src={e.image} alt="" sizes="80px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
      </div>
      <div className="min-w-0">
        {label && <p className="text-xs sm:text-sm uppercase tracking-widest text-gray-400 mb-1">{label}</p>}
        <p className="text-lg sm:text-xl font-bold text-white line-clamp-1 group-hover:text-[#00FFDF] transition-colors">{e.title}</p>
        <p className="text-sm text-[#00FFDF]">{formatDate(e)}</p>
      </div>
    </TransitionLink>
  );
}

function EventFooterNav({ event }: { event: EventItem }) {
    const { prev, next } = getAdjacent(eventsList, event.id);
  const related = getRelated(eventsList, event.id, 3);
  return (
    <div className="mt-20 md:mt-28 flex flex-col gap-14">
      {(prev || next) && (
        <nav aria-label="More events" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {prev ? <MiniCard e={prev} label="← Previous event" /> : <span />}
          {next && (
            <div className="md:text-right">
              <MiniCard e={next} label="Next event →" />
            </div>
          )}
        </nav>
      )}
      {related.length > 0 && (
        <section aria-labelledby="related">
          <h2 id="related" className="section-title mb-6 text-center md:text-left">You may also like</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {related.map((r) => (
              <MiniCard key={r.id} e={r} label={r.category} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
