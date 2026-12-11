import type { Metadata } from "next";
import Link from "next/link";
import Station from "./world/Station";

export const metadata: Metadata = { title: "Lost in the void" };

const WAYS = [
  { href: "/", label: "Origin" },
  { href: "/events", label: "Event Galaxy" },
  { href: "/anveshan", label: "Library" },
  { href: "/about", label: "Archive" },
  { href: "/team", label: "Constellation" },
];

export default function NotFound() {
  return (
    <>
      <Station id="void" />
      <section className="stage wrap flex flex-col justify-end pb-[12svh] pt-[calc(var(--hud-h)+3rem)]">
        <div className="enter">
          <p className="kicker">Error 404 · Signal lost</p>
          <h1 className="display-xl mt-6">
            Past the <span className="holo">event horizon</span>
          </h1>
          <p className="lede mt-8 max-w-xl">This page fell into the void: the link is broken or the page has moved. Nothing escapes from here, except you.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/" className="btn btn--solid">
              ← Escape to Origin
            </Link>
          </div>
          <nav aria-label="Stations" className="mt-10 flex flex-wrap gap-2">
            {WAYS.slice(1).map((w) => (
              <Link key={w.href} href={w.href} className="chip">
                {w.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </>
  );
}
