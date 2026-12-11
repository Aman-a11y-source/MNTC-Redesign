import { notFound } from "next/navigation";
import { renderOg, imageDataUri, OG_SIZE, OG_CONTENT_TYPE } from "@/app/lib/og";
import { formatDate, CATEGORY_META } from "@/app/lib/events";
import { eventsList, getEvent } from "../eventsData";

export const alt = "MNTC event";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export function generateStaticParams() {
  return eventsList.map((e) => ({ id: e.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const event = getEvent((await params).id);
  if (!event) notFound();
  return renderOg({
    eyebrow: CATEGORY_META[event.category].short,
    title: event.title,
    subtitle: formatDate(event) + (event.venue ? ` · ${event.venue}` : ""),
    image: await imageDataUri(event.image),
    tone: CATEGORY_META[event.category].tone === "#7C3AED" ? "purple" : "cyan",
  });
}
