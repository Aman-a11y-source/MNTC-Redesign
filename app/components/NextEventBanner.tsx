"use client";

import { useSyncExternalStore } from "react";
import TransitionLink from "./TransitionLink";
import { useNow } from "../hooks/useNow";
import { getUpcoming, eventStart, formatDate, type EventItem } from "../lib/events";

const KEY = "mntc-banner-dismissed";
const subscribe = (cb: () => void) => {
  window.addEventListener("mntc:banner", cb);
  return () => window.removeEventListener("mntc:banner", cb);
};
const readDismissed = () => {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
};

function countdown(ms: number) {
  const mins = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (d > 0) return `in ${d}d ${h}h`;
  if (h > 0) return `in ${h}h ${m}m`;
  return `in ${m}m`;
}

/** Slim "next event" strip under the header. Renders nothing when no event is upcoming. */
export default function NextEventBanner({ events }: { events: EventItem[] }) {
  const now = useNow();
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => "");
  if (!now) return null;

  const next = getUpcoming(events, now)[0];
  if (!next || dismissed === next.id) return null;

  const startsIn = eventStart(next).getTime() - now.getTime();
  const when = next.dateLabel ? formatDate(next) : startsIn > 0 ? countdown(startsIn) : "happening now";

  const dismiss = () => {
    try {
      sessionStorage.setItem(KEY, next.id);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event("mntc:banner"));
  };

  return (
    <div className="relative z-20 border-b border-[#7C3AED]/30 bg-gradient-to-r from-[#7C3AED]/20 via-[#0e0d19] to-[#00FFDF]/10 animate-fadeIn">
      <div className="container-site flex items-center justify-center gap-3 py-2.5 text-sm sm:text-base">
        <span className="w-2 h-2 rounded-full bg-[#00FFDF] animate-pulse shrink-0" aria-hidden="true" />
        <p className="text-gray-200 truncate">
          <span className="font-bold text-white">{next.title}</span>
          <span className="text-gray-400"> · </span>
          <span className="font-semibold text-[#00FFDF] tabular-nums">{when}</span>
        </p>
        <TransitionLink
          href={`/events/${next.id}`}
          className="shrink-0 font-bold uppercase tracking-widest text-xs sm:text-sm text-white underline underline-offset-4 decoration-[#00FFDF] hover:text-[#00FFDF] cursor-target"
        >
          {next.registerUrl ? "Register" : "Details"} &rarr;
        </TransitionLink>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss event banner"
          className="absolute right-3 sm:right-6 text-gray-400 hover:text-white text-lg leading-none cursor-target"
        >
          &times;
        </button>
      </div>
    </div>
  );
}
