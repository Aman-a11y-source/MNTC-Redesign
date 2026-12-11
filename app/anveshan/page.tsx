import type { Metadata } from "next";
import { Suspense } from "react";
import Reader from "./Reader";
import { ANVESHAN_EDITION } from "./contents";

export const metadata: Metadata = {
  title: "Anveshan",
  description: `Anveshan: the official tech magazine of Maths N Tech Club, NIT Durgapur. Read Edition ${ANVESHAN_EDITION} online or download it.`,
};

export default function AnveshanPage() {
  return (
    <Suspense>
      <Reader />
    </Suspense>
  );
}
