"use client";

/**
 * IntroLoader: first-visit intro, "0 → ∞".
 *
 *  1. Fibonacci numbers race upwards (0, 1, 1, 2, 3, 5, 8 … 102,334,155), blurring as they speed up.
 *  2. The number collapses and an ∞ (lemniscate of Bernoulli) is drawn in its place.
 *  3. Once the page has loaded, the ∞ morphs into the MNTC wordmark, "Beyond Infinity" appears,
 *     and the curtains split open onto the page.
 *
 * Plays once per browser session (about 3.5 s); click or any key skips.
 * Whether it plays is decided before first paint by INTRO_HEAD_SCRIPT (see layout.tsx),
 * so returning visitors never see a flash of it.
 */

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { LOGO_PATH, LOGO_VIEWBOX } from "./logoPath";
import "./IntroLoader.css";

export const INTRO_KEY = "mntc-intro-seen";

/** Runs in <head> before paint. Keep it tiny and dependency-free. */
export const INTRO_HEAD_SCRIPT = `(function(){var d=document.documentElement;try{if(sessionStorage.getItem('${INTRO_KEY}')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('intro-seen');return}d.classList.add('intro-playing');setTimeout(function(){d.classList.remove('intro-playing')},4500)}catch(e){d.classList.add('intro-seen')}})();`;

const MAX_WAIT_MS = 2200;
const LAST_N = 40; // F(40) = 102,334,155

/** Lemniscate of Bernoulli in the wordmark's 413 × 136 box. */
const INFINITY_PATH = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 96; i++) {
    const t = (i / 96) * Math.PI * 2 + Math.PI / 2;
    const d = 1 + Math.sin(t) ** 2;
    pts.push(`${(206.5 + (180 * Math.cos(t)) / d).toFixed(1)} ${(68 + (180 * Math.sin(t) * Math.cos(t)) / d).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
})();

const FIB = (() => {
  const f = [0, 1];
  while (f.length <= LAST_N) f.push(f[f.length - 1] + f[f.length - 2]);
  return f;
})();

function whenReady(): Promise<void> {
  const load = new Promise<void>((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, MAX_WAIT_MS));
  return Promise.race([Promise.all([document.fonts?.ready, load]).then(() => undefined), timeout]);
}

export default function IntroLoader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const html = document.documentElement;
    if (!root || !html.classList.contains("intro-playing")) return;
    gsap.registerPlugin(MorphSVGPlugin);

    const q = <T extends Element>(sel: string) => root.querySelector(sel) as T;
    const num = q<HTMLElement>(".intro-fib-n");
    const idx = q<HTMLElement>(".intro-fib-i");
    const inf = q<SVGPathElement>(".intro-inf");
    const len = inf.getTotalLength();
    const fib = { n: 0 };
    let finished = false;
    let ready = false;

    const writeFib = () => {
      const n = Math.min(LAST_N, Math.round(fib.n));
      num.textContent = FIB[n].toLocaleString("en-IN");
      idx.textContent = String(n);
    };

    const exit = () => {
      if (finished) return;
      finished = true;
      main.kill();
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {
        /* private mode – fine */
      }
      gsap
        .timeline({
          onComplete: () => {
            html.classList.remove("intro-playing");
            html.classList.add("intro-seen");
            setDone(true);
          },
        })
        .to(q(".intro-content"), { opacity: 0, scale: 0.96, duration: 0.25, ease: "power2.in" })
        .add(() => {
          root.classList.add("is-opening");
          html.classList.remove("intro-playing");
          window.dispatchEvent(new CustomEvent("mntc:intro-done"));
        })
        .to(q(".intro-curtain--l"), { xPercent: -101, duration: 0.75, ease: "power4.inOut" }, "<")
        .to(q(".intro-curtain--r"), { xPercent: 101, duration: 0.75, ease: "power4.inOut" }, "<");
    };

    gsap.set(inf, { strokeDasharray: len, strokeDashoffset: len });

    const main = gsap.timeline();
    main
      // 1. Fibonacci race, accelerating and blurring.
      .fromTo(q(".intro-fib"), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, 0)
      .to(fib, { n: LAST_N, duration: 1.1, ease: "power2.in", onUpdate: writeFib }, 0.1)
      .to(num, { filter: "blur(5px)", scale: 1.12, duration: 0.45, ease: "power2.in" }, 0.75)
      // 2. Collapse into ∞.
      .to(q(".intro-fib"), { scaleX: 0, opacity: 0, duration: 0.25, ease: "power3.in" }, 1.2)
      .to(inf, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut" }, 1.25)
      .add(() => {
        if (ready) morph();
      }, 1.85);

    // 3. ∞ → MNTC wordmark (only once the page is ready).
    let morphed = false;
    const morph = () => {
      if (morphed || finished) return;
      morphed = true;
      gsap
        .timeline({ onComplete: () => void setTimeout(exit, 250) })
        .to(inf, { morphSVG: LOGO_PATH, duration: 0.7, ease: "power3.inOut" })
        .to(inf, { fill: "#00FFDF", fillOpacity: 1, strokeWidth: 0, duration: 0.4, ease: "power1.out" }, 0.4)
        .fromTo(q(".intro-tagline"), { opacity: 0, y: 8, letterSpacing: "0.9em" }, { opacity: 1, y: 0, letterSpacing: "0.45em", duration: 0.5 }, 0.45);
    };

    whenReady().then(() => {
      ready = true;
      if (main.time() >= 1.85) morph();
    });

    const skip = () => exit();
    root.addEventListener("click", skip);
    window.addEventListener("keydown", skip);
    return () => {
      root.removeEventListener("click", skip);
      window.removeEventListener("keydown", skip);
      main.kill();
    };
  }, []);

  if (done) return null;

  return (
    <div id="intro-loader" ref={rootRef} aria-hidden="true">
      <div className="intro-curtain intro-curtain--l" />
      <div className="intro-curtain intro-curtain--r" />
      <div className="intro-content">
        <div className="intro-fib">
          <span className="intro-fib-label">
            F<sub className="intro-fib-i">0</sub>
          </span>
          <span className="intro-fib-n">0</span>
        </div>
        <svg className="intro-svg" viewBox={LOGO_VIEWBOX} aria-hidden="true">
          <defs>
            <linearGradient id="intro-grad" x1="0" x2="1">
              <stop offset="0" stopColor="#7C3AED" />
              <stop offset="0.5" stopColor="#9FFFF3" />
              <stop offset="1" stopColor="#00FFDF" />
            </linearGradient>
          </defs>
          <path className="intro-inf" d={INFINITY_PATH} />
        </svg>
        <div className="intro-tagline">Beyond Infinity</div>
        <div className="intro-skip">Click or press any key to skip</div>
      </div>
    </div>
  );
}
