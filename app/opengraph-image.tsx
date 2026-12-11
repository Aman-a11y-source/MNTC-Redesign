import { renderOg, OG_SIZE, OG_CONTENT_TYPE } from "@/app/lib/og";

export const alt = "Maths N Tech Club, NIT Durgapur";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOg({
    eyebrow: "Beyond Infinity",
    title: "Maths N Tech Club",
    subtitle: "The official knowledge club of NIT Durgapur since 2004.",
  });
}
