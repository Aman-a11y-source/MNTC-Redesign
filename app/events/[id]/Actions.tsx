"use client";

import { useState } from "react";
import { useNow } from "@/app/hooks/useNow";
import { isUpcoming, type EventItem } from "@/app/lib/events";

/** Register (only while upcoming), add to calendar, and share. */
export default function Actions({ e }: { e: EventItem }) {
  const now = useNow();
  const live = !!now && isUpcoming(e, now);
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    const data = { title: `${e.title} | MNTC`, text: e.description.split("\n")[0], url };
    try {
      if (navigator.share) return void (await navigator.share(data));
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* the visitor cancelled the share sheet */
    }
  };

  return (
    <div className="flex flex-wrap gap-3">
      {live && e.registerUrl && (
        <a href={e.registerUrl} target="_blank" rel="noopener noreferrer" className="btn btn--warm btn--solid">
          Register ↗
        </a>
      )}
      {live && (
        <a href={`/events/${e.id}/calendar.ics`} download className="btn">
          + Add to calendar
        </a>
      )}
      <button type="button" className="btn btn--violet" onClick={share} aria-live="polite">
        {copied ? "Link copied ✓" : "Share ↗"}
      </button>
    </div>
  );
}
