import type { Metadata } from "next";
import TransitionLink from "./components/TransitionLink";
import Magnetic from "./components/Magnetic";
import NotFoundRiddle from "./components/NotFoundRiddle";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="page-shell flex items-center">
      <div className="ambient-blob ambient-blob--purple ambient-blob--pulse top-1/4 left-1/4 w-96 h-96" />
      <div className="ambient-blob ambient-blob--cyan bottom-1/4 right-1/4 w-96 h-96" />

      <div className="container-site section-y flex flex-col items-center text-center gap-8">
        <div aria-hidden="true" className="font-black leading-none text-[clamp(6rem,22vw,14rem)] tracking-tighter">
          <span className="text-[#00FFDF] neon-glow-cyan">4</span>
          <span className="text-white/90">0</span>
          <span className="text-[#7C3AED] neon-glow-purple">4</span>
        </div>
        <div>
          <h1 className="section-title">This page went beyond infinity</h1>
          <p className="body-copy text-gray-400 mt-3">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        </div>
        <NotFoundRiddle />
        <div className="flex flex-wrap gap-4 justify-center">
          <Magnetic>
            <TransitionLink href="/" className="btn-neon btn-neon--solid tone-cyan cursor-target">Take me home</TransitionLink>
          </Magnetic>
          <Magnetic>
            <TransitionLink href="/events" className="btn-neon tone-purple cursor-target">Browse events</TransitionLink>
          </Magnetic>
        </div>
      </div>
    </div>
  );
}
