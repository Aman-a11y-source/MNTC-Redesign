import { CATEGORY_META, formatDate, type EventCategory, type EventItem } from "./events";

export type EventView = "galaxy" | "timeline";

/** Shared by the events page list and the 3D galaxy so both always agree. */
export function matchesEvent(e: EventItem, cat: EventCategory | "all", q: string) {
  if (cat !== "all" && e.category !== cat) return false;
  const s = q.trim().toLowerCase();
  if (!s) return true;
  return [e.title, e.description, CATEGORY_META[e.category].short, formatDate(e), e.venue ?? ""].join(" ").toLowerCase().includes(s);
}
