"use client";

import Image from "next/image";
import Link from "next/link";
import { useNow } from "@/app/hooks/useNow";
import { formatDate, getUpcoming, isUpcoming, sortByDateDesc, type EventItem } from "@/app/lib/events";
import { ANVESHAN_EDITION, ANVESHAN_PAGES } from "@/app/anveshan/contents";

/** "Latest from MNTC": the next upcoming (or most recent) event, and the current Anveshan. */
export default function Latest({ events }: { events: EventItem[] }) {
  const now = useNow();
  const latest = (now && getUpcoming(events, now)[0]) ?? sortByDateDesc(events)[0];
  const upcoming = !!now && isUpcoming(latest, now);
  const cards = [
    {
      href: `/events/${latest.id}`,
      image: latest.image,
      eyebrow: upcoming ? "Upcoming" : "Latest event",
      title: latest.title,
      meta: formatDate(latest),
      cta: upcoming && latest.registerUrl ? "Register" : "View event",
      violet: false,
    },
    {
      href: "/anveshan#read",
      image: `${ANVESHAN_PAGES}/page-001.webp`,
      eyebrow: "Magazine",
      title: `Anveshan · Edition ${ANVESHAN_EDITION}`,
      meta: "Our annual technical magazine",
      cta: "Flip through it",
      violet: true,
    },
  ];
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {cards.map((c) => (
        <Link key={c.href} href={c.href} className={`panel ${c.violet ? "panel--violet" : ""} group grid grid-cols-[110px_minmax(0,1fr)] sm:grid-cols-[150px_minmax(0,1fr)] gap-6 pad`}>
          <div className="relative aspect-[3/4] overflow-hidden">
            <Image src={c.image} alt="" fill sizes="150px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
          </div>
          <div className="flex flex-col min-w-0">
            <p className={`kicker ${c.violet ? "text-[var(--lilac)]!" : ""}`}>{c.eyebrow}</p>
            <h3 className="card-title mt-4">{c.title}</h3>
            <p className="muted mt-2">{c.meta}</p>
            <span className={`cta mt-auto pt-6 ${c.violet ? "cta--violet" : ""}`}>
              {c.cta} <span aria-hidden="true">→</span>
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
