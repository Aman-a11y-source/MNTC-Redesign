import type { MetadataRoute } from "next";
import { eventsList } from "./events/eventsData";

// Set NEXT_PUBLIC_SITE_URL in the deployment environment so sitemap URLs are absolute.
const BASE = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/anveshan", "/events", "/team"];
  return [
    ...pages.map((p) => ({ url: `${BASE}${p || "/"}` })),
    ...eventsList.map((e) => ({ url: `${BASE}/events/${e.id}` })),
  ];
}
