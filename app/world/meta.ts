import type { StationId } from "./store";

/** Page names and links as the site has always used them (shown in the top bar and the menu). */
export const STATION_INFO: Record<StationId, { name: string; href: string; blurb: string }> = {
  origin: { name: "Home", href: "/", blurb: "Go to home page" },
  galaxy: { name: "Events", href: "/events", blurb: "Check our events" },
  closeup: { name: "Events", href: "/events", blurb: "" },
  library: { name: "Anveshan", href: "/anveshan", blurb: "View our magazine" },
  archive: { name: "About Us", href: "/about", blurb: "Learn about us" },
  constellation: { name: "Our Team", href: "/team", blurb: "Meet the team" },
  void: { name: "Page not found", href: "/", blurb: "" },
};

/** Menu order, as in the original menu. */
export const MAP_STATIONS: StationId[] = ["origin", "archive", "library", "galaxy", "constellation"];
