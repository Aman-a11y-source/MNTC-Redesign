"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Lightbox from "@/app/ui/Lightbox";
import { GALLERY } from "@/app/world/content";

/**
 * The club photos. In the 3D world they spiral around the camera (click one there);
 * in the 2D world they form a grid. Both open the same lightbox.
 */
export default function Moments() {
  const [open, setOpen] = useState<number | null>(null);
  useEffect(() => {
    const on = (e: Event) => setOpen((e as CustomEvent<number>).detail);
    window.addEventListener("mntc:photo", on);
    return () => window.removeEventListener("mntc:photo", on);
  }, []);
  return (
    <>
      <div className="only-2d grid grid-cols-2 md:grid-cols-3 gap-3 mt-12">
        {GALLERY.map((src, i) => (
          <button key={src} type="button" onClick={() => setOpen(i)} className="relative aspect-[3/2] overflow-hidden panel" aria-label={`Open photo ${i + 1}`}>
            <Image src={src} alt="" fill sizes="(min-width: 768px) 33vw, 50vw" className="object-cover hover:scale-105 transition-transform duration-700" />
          </button>
        ))}
      </div>
      <Lightbox photos={GALLERY} index={open} onChange={setOpen} />
    </>
  );
}
