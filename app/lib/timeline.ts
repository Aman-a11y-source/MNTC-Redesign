import { eventsList } from "@/app/events/eventsData";
import { eventYear } from "./events";
import { FOUNDED } from "./stats";
import { ANVESHAN_EDITION } from "@/app/anveshan/contents";

export interface YearMark {
  year: number;
  notes: string[];
}

/** One entry per year since the club was founded; notes come from the event data. */
export function clubTimeline(now = new Date()): YearMark[] {
  const last = now.getFullYear();
  const byYear = new Map<number, string[]>();
  for (const e of [...eventsList].sort((a, b) => a.date.localeCompare(b.date))) {
    const y = eventYear(e);
    byYear.set(y, [...(byYear.get(y) ?? []), e.title]);
  }
  const marks: YearMark[] = [];
  for (let y = FOUNDED; y <= last; y++) {
    const notes = [...(byYear.get(y) ?? [])];
    if (y === FOUNDED) notes.unshift("Maths N Tech Club founded at NIT Durgapur");
    if (y === 2025) notes.push(`Anveshan Edition ${ANVESHAN_EDITION}`);
    marks.push({ year: y, notes });
  }
  return marks;
}
