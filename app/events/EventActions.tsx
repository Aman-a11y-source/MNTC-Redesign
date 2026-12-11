"use client";

import { useState } from "react";
import { useNow } from "@/app/hooks/useNow";
import { type EventItem, isUpcoming } from "@/app/lib/events";
import Magnetic from "@/app/components/Magnetic";

export default function EventActions({ event }: { event: EventItem }) {
  const now = useNow();
  const upcoming = now ? isUpcoming(event, now) : false;
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    const data = { title: `${event.title} | MNTC`, text: event.description.split("\n")[0], url };
    if (navigator.share) {
      try {
        await navigator.share(data);
      } catch {
        /* user closed the share sheet */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
      {upcoming && event.registerUrl && (
        <Magnetic>
          <a href={event.registerUrl} {...(event.registerUrl.startsWith("/") ? {} : { target: "_blank", rel: "noopener noreferrer" })} className="btn-neon btn-neon--solid tone-cyan cursor-target uppercase tracking-widest">
            Register now <span aria-hidden="true">{event.registerUrl.startsWith("/") ? "→" : "↗"}</span>
          </a>
        </Magnetic>
      )}
      {upcoming && !event.dateLabel && (
        <a href={`/events/${event.id}/calendar.ics`} download={`${event.id}.ics`} className="btn-neon tone-purple cursor-target">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M16 3v4M8 3v4M3 11h18M12 14v4M10 16h4" />
          </svg>
          Add to calendar
        </a>
      )}
      <button type="button" onClick={share} className="btn-neon tone-purple cursor-target" aria-live="polite">
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
        </svg>
        {copied ? "Link copied!" : "Share"}
      </button>
    </div>
  );
}
