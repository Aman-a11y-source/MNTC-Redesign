import type { StationId } from "./store";

/** Names and links of the stations (used by the HUD and the map; no 3D code here). */
export const STATION_INFO: Record<StationId, { n: string; name: string; href: string; blurb: string }> = {
  origin: { n: "00", name: "Origin", href: "/", blurb: "Where everything starts" },
  galaxy: { n: "01", name: "Event Galaxy", href: "/events", blurb: "Every event we have hosted" },
  closeup: { n: "01", name: "Event", href: "/events", blurb: "" },
  library: { n: "02", name: "Library", href: "/anveshan", blurb: "Anveshan, our magazine" },
  archive: { n: "03", name: "Archive", href: "/about", blurb: "Our story since 2004" },
  constellation: { n: "04", name: "Constellation", href: "/team", blurb: "The people of MNTC" },
  void: { n: "∅", name: "The Void", href: "/", blurb: "" },
};

export const MAP_STATIONS: StationId[] = ["origin", "galaxy", "library", "archive", "constellation"];
