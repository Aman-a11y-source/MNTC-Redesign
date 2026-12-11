"use client";

import Image from "next/image";
import Link from "next/link";
import { useNow } from "@/app/hooks/useNow";
import { CATEGORY_META, formatDate, getUpcoming, isUpcoming, sortByDateDesc, type EventItem } from "@/app/lib/events";

/** The next upcoming event, or the most recent one, as a "transmission" card. */
export default function Latest({ events }: { events: EventItem[] }) {
  const now = useNow();
  const e = (now && getUpcoming(events, now)[0]) ?? sortByDateDesc(events)[0];
  const live = !!now && isUpcoming(e, now);
  const meta = CATEGORY_META[e.category];
  return (
    <Link href={`/events/${e.id}`} className="panel group grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] gap-0 overflow-hidden" data-cursor="Open event">
      <div className="relative aspect-[4/5] md:aspect-auto md:min-h-[420px] overflow-hidden">
        <Image src={e.image} alt="" fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
      </div>
      <div className="p-7 md:p-12 flex flex-col justify-between gap-10">
        <div className="flex flex-wrap items-center gap-3">
          <span className="chip" aria-pressed="true" style={{ ["--chip" as string]: live ? "var(--warm)" : meta.tone }}>
            {live ? "● Incoming" : "Last transmission"}
          </span>
          <span className="mono text-xs tracking-[0.2em] text-[var(--muted)] uppercase">{meta.short}</span>
        </div>
        <div>
          <p className="mono text-sm text-[var(--cyan)] tracking-[0.15em]">{formatDate(e)}</p>
          <h3 className="display-m mt-3 group-hover:text-[var(--cyan)] transition-colors">{e.title}</h3>
          <p className="muted mt-5 line-clamp-3 max-w-xl">{e.description}</p>
        </div>
        <span className="mono text-xs tracking-[0.25em] uppercase text-[var(--cyan)]">Open coordinates →</span>
      </div>
    </Link>
  );
}
