import { renderOg, imageDataUri, OG_SIZE, OG_CONTENT_TYPE } from "@/app/lib/og";
import { ANVESHAN_EDITION, ANVESHAN_PAGES } from "./contents";

export const alt = `Anveshan Edition ${ANVESHAN_EDITION}, the annual tech magazine of MNTC`;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image() {
  return renderOg({
    eyebrow: `Edition ${ANVESHAN_EDITION} · Read online`,
    title: "Anveshan",
    subtitle: "The annual technical magazine of Maths N Tech Club.",
    image: await imageDataUri(`${ANVESHAN_PAGES}/page-001.webp`),
    tone: "purple",
  });
}
