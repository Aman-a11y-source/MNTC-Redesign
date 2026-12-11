"use client";

import dynamic from "next/dynamic";
import pages from "@/public/anveshan/pages/pages.json";
import { ANVESHAN_EDITION, ANVESHAN_PAGES, TOC } from "./contents";

const Flipbook = dynamic(() => import("@/app/components/Flipbook"), {
  ssr: false,
  loading: () => <div className="w-full max-w-[1240px] h-[60svh] rounded-[28px] border border-[#00FFDF]/20 bg-[#0c0b14]" />,
});

export default function AnveshanFlipbook() {
  return (
    <Flipbook
      basePath={ANVESHAN_PAGES}
      pageCount={pages.count}
      pageWidth={pages.width}
      pageHeight={pages.height}
      title={`Anveshan Edition ${ANVESHAN_EDITION}`}
      toc={TOC}
    />
  );
}
