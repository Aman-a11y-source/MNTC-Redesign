import type { EventItem } from "@/app/lib/events";
import type { TeamGroup } from "@/app/lib/types";

export const FOUNDED = 2004;

export interface SiteStat {
  value: number;
  suffix: string;
  label: string;
}

/** Numbers for the home page strip, computed from the live data. */
export function getSiteStats(events: EventItem[], team: TeamGroup[], anveshanEdition: number): SiteStat[] {
  // Unique students across the current team and all alumni batches (faculty excluded).
  const members = new Set(
    team.filter((g) => g.kind !== "faculty").flatMap((g) => g.members.map((m) => m.name.trim().toLowerCase()))
  ).size;
  return [
    { value: new Date().getFullYear() - FOUNDED, suffix: "+", label: "Years of MNTC" },
    { value: events.length, suffix: "+", label: "Events hosted" },
    { value: members, suffix: "+", label: "Members & alumni" },
    { value: anveshanEdition, suffix: "", label: "Anveshan editions" },
  ];
}
