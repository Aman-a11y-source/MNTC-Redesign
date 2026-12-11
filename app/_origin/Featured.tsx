"use client";

import Image from "next/image";
import Link from "next/link";
import Reveal from "@/app/ui/Reveal";
import { useNow } from "@/app/hooks/useNow";
import { CATEGORY_META, formatDate, isUpcoming, type EventItem } from "@/app/lib/events";

/** "Our Brand · Major Club Events": the featured events, alternating left and right. */
export default function Featured({ events }: { events: EventItem[] }) {
  const now = useNow();
  return (
    <div className="mt-14 grid gap-6">
      {events.map((e, i) => {
        const meta = CATEGORY_META[e.category];
        const live = !!now && isUpcoming(e, now);
        return (
          <Reveal key={e.id}>
            <Link
              href={`/events/${e.id}`}
              className={`panel group grid md:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)] gap-8 pad items-center ${i % 2 ? "md:grid-cols-[minmax(0,1fr)_minmax(0,0.42fr)]" : ""}`}
              style={{ ["--chip" as string]: meta.tone }}
            >
              <div className={`relative aspect-[4/5] overflow-hidden max-w-sm w-full ${i % 2 ? "md:order-2 md:justify-self-end" : ""}`}>
                <Image src={e.image} alt={`${e.title} poster`} fill sizes="(min-width: 768px) 30vw, 90vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
              <div className={i % 2 ? "md:text-right" : ""}>
                <p className="kicker" style={{ color: meta.tone }}>
                  {meta.eyebrow}
                </p>
                <h3 className="display-m mt-5 transition-colors group-hover:text-[var(--cyan)]">{e.title}</h3>
                <p className="mono text-sm text-[var(--cyan)] mt-4 tracking-[0.1em]">{formatDate(e)}</p>
                <p className={`muted mt-5 line-clamp-3 max-w-xl ${i % 2 ? "md:ml-auto" : ""}`}>{e.description}</p>
                <span className="cta mt-8">
                  {live ? "Details & Register" : "Learn More"} <span aria-hidden="true">→</span>
                </span>
              </div>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}
