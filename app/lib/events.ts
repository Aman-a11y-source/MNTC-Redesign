/** Shared event model + date helpers. The events themselves are in app/events/eventsData.ts. */
export type EventCategory = "AAROHAN EVENTS" | "WORKSHOPS" | "FINANCE EVENTS" | "FUN EVENTS" | "HACKATHON";

export interface EventItem {
  id: string;
  title: string;
  /** ISO date, YYYY-MM-DD (India time). Use YYYY-MM-01 + dateLabel when only the month is known. */
  date: string;
  /** Optional last day for multi-day events (YYYY-MM-DD). */
  endDate?: string;
  /** Overrides the displayed date, e.g. "Dec 2025". */
  dateLabel?: string;
  /** Start time shown on the detail page, e.g. "9:00 AM". */
  time?: string;
  venue?: string;
  /** Registration form link. The Register button only shows while the event is upcoming. */
  registerUrl?: string;
  description: string;
  image: string;
  category: EventCategory;
}

/** Colour + section copy per category, shared by the events list and detail pages. */
export const CATEGORY_META: Record<
  EventCategory,
  { tone: string; short: string; eyebrow: string; heading: string; glow: string }
> = {
  "AAROHAN EVENTS": {
    short: "Aarohan",
    tone: "#00FFDF",
    eyebrow: "Annual Fest",
    heading: "Aarohan Flagship Events",
    glow: "border-[#00FFDF]/30 hover:border-[#00FFDF] hover:shadow-[0_0_20px_rgba(0,255,223,0.2)]",
  },
  WORKSHOPS: {
    short: "Workshops",
    tone: "#10B981",
    eyebrow: "Skill Building",
    heading: "Learning Workshops",
    glow: "border-[#10B981]/30 hover:border-[#10B981] hover:shadow-[0_0_20px_rgba(16,185,129,0.2)]",
  },
  "FINANCE EVENTS": {
    short: "Finance",
    tone: "#F59E0B",
    eyebrow: "Market Simulations",
    heading: "Financial Events",
    glow: "border-[#F59E0B]/30 hover:border-[#F59E0B] hover:shadow-[0_0_20px_rgba(245,158,11,0.2)]",
  },
  HACKATHON: {
    short: "Hackathons",
    tone: "#8B5CF6",
    eyebrow: "Competitive Coding",
    heading: "Ideations & Hackathons",
    glow: "border-[#8B5CF6]/30 hover:border-[#8B5CF6] hover:shadow-[0_0_20px_rgba(139,92,246,0.2)]",
  },
  "FUN EVENTS": {
    short: "Fun",
    tone: "#EF4444",
    eyebrow: "Interactive Challenges",
    heading: "Fun Events",
    glow: "border-[#EF4444]/30 hover:border-[#EF4444] hover:shadow-[0_0_20px_rgba(239,68,68,0.2)]",
  },
};

/** Display order of sections on /events. */
export const CATEGORY_ORDER: EventCategory[] = ["AAROHAN EVENTS", "WORKSHOPS", "FINANCE EVENTS", "HACKATHON", "FUN EVENTS"];

// ───────────────────────── Date helpers ─────────────────────────

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const IST = "+05:30";

const parts = (iso: string) => iso.split("-").map(Number) as [number, number, number];

/** "2025-10-19" → "Oct 19, 2025" (no Date/locale involved, so server and client always agree). */
export function formatDate(e: Pick<EventItem, "date" | "endDate" | "dateLabel">): string {
  if (e.dateLabel) return e.dateLabel;
  const [y, m, d] = parts(e.date);
  if (e.endDate && e.endDate !== e.date) {
    const [y2, m2, d2] = parts(e.endDate);
    if (y2 === y && m2 === m) return `${MONTHS[m - 1]} ${d}–${d2}, ${y}`;
    return `${MONTHS[m - 1]} ${d}, ${y} – ${MONTHS[m2 - 1]} ${d2}, ${y2}`;
  }
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

export const eventYear = (e: EventItem) => parts(e.date)[0];

/** Start of the event (09:00 IST unless the exact time is unknown). */
export const eventStart = (e: EventItem) => new Date(`${e.date}T09:00:00${IST}`);
/** End of the event's last day, India time (end of the month for month-only dates). */
export function eventEnd(e: EventItem) {
  if (e.endDate) return new Date(`${e.endDate}T23:59:59${IST}`);
  if (e.dateLabel) {
    const [y, m] = parts(e.date);
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return new Date(`${y}-${String(m).padStart(2, "0")}-${String(last).padStart(2, "0")}T23:59:59${IST}`);
  }
  return new Date(`${e.date}T23:59:59${IST}`);
}

export const isUpcoming = (e: EventItem, now: Date = new Date()) => eventEnd(e) >= now;

/** Newest first. */
export const sortByDateDesc = (list: EventItem[]) => [...list].sort((a, b) => b.date.localeCompare(a.date));

export function getUpcoming(list: EventItem[], now: Date = new Date()) {
  return [...list].filter((e) => isUpcoming(e, now)).sort((a, b) => a.date.localeCompare(b.date));
}

/** Previous/next in chronological order. */
export function getAdjacent(all: EventItem[], id: string) {
  const list = [...all].sort((a, b) => a.date.localeCompare(b.date));
  const i = list.findIndex((e) => e.id === id);
  return { prev: i > 0 ? list[i - 1] : undefined, next: i >= 0 && i < list.length - 1 ? list[i + 1] : undefined };
}

/** Same category first, then the most recent others. */
export function getRelated(all: EventItem[], id: string, count = 3) {
  const ev = all.find((e) => e.id === id);
  if (!ev) return [];
  const others = sortByDateDesc(all.filter((e) => e.id !== id));
  const same = others.filter((e) => e.category === ev.category);
  const rest = others.filter((e) => e.category !== ev.category);
  return [...same, ...rest].slice(0, count);
}
