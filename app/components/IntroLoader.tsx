"use client";

/**
 * IntroLoader — first-visit intro.
 *
 *  1. Maths/tech glyphs fly in from the edges and orbit the centre.
 *  2. They collapse into a flash that resolves into the "I MNTC I" mark
 *     (same mark as the page transition) while a counter tracks loading.
 *  3. Curtains split open onto the page and the hero animates in.
 *
 * Plays once per browser session, ≈2.5s, click / any key skips.
 * Whether it plays is decided before first paint by INTRO_HEAD_SCRIPT (see layout.tsx),
 * so returning visitors never see a flash of it.
 */

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import "./IntroLoader.css";

export const INTRO_KEY = "mntc-intro-seen";

/** Runs in <head> before paint. Keep it tiny and dependency-free. */
export const INTRO_HEAD_SCRIPT = `(function(){var d=document.documentElement;try{if(sessionStorage.getItem('${INTRO_KEY}')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('intro-seen');return}d.classList.add('intro-playing');setTimeout(function(){d.classList.remove('intro-playing')},4500)}catch(e){d.classList.add('intro-seen')}})();`;

const GLYPHS = ["π", "∑", "∞", "∫", "√", "</>", "∂", "θ", "λ", "{ }", "Δ", "≈"];
const MAX_WAIT_MS = 2200;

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

    const q = <T extends Element>(sel: string) => root.querySelector(sel) as T;
    const glyphs = root.querySelectorAll<HTMLElement>(".intro-glyph");
    const counterEl = q<HTMLElement>(".intro-counter-value");
    const counter = { v: 0 };
    let finished = false;
    let ready = false;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const ringR = Math.min(170, Math.min(vw, vh) * 0.28);

    const writeCounter = () => {
      counterEl.textContent = String(Math.round(counter.v)).padStart(2, "0");
    };

    const exit = () => {
      if (finished) return;
      finished = true;
      gsap.killTweensOf([counter, ...glyphs]);
      main.kill();
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {
        /* private mode – fine */
      }
      const out = gsap.timeline({
        onComplete: () => {
          html.classList.remove("intro-playing");
          html.classList.add("intro-seen");
          setDone(true);
        },
      });
      out
        .to(counter, { v: 100, duration: 0.2, onUpdate: writeCounter })
        .to(q(".intro-content"), { opacity: 0, scale: 0.96, duration: 0.25, ease: "power2.in" })
        .add(() => {
          root.classList.add("is-opening");
          html.classList.remove("intro-playing");
          window.dispatchEvent(new CustomEvent("mntc:intro-done"));
        })
        .to(q(".intro-curtain--l"), { xPercent: -101, duration: 0.75, ease: "power4.inOut" }, "<")
        .to(q(".intro-curtain--r"), { xPercent: 101, duration: 0.75, ease: "power4.inOut" }, "<");
    };

    // Phase 1 – glyphs fly in to an orbit ring.
    gsap.set(glyphs, {
      x: () => gsap.utils.random(-1, 1) * vw * 0.65,
      y: () => gsap.utils.random(-1, 1) * vh * 0.6,
      rotation: () => gsap.utils.random(-200, 200),
      scale: 0.5,
      opacity: 0,
    });

    const main = gsap.timeline();
    main
      .to(glyphs, {
        x: (i: number) => Math.cos((i / glyphs.length) * Math.PI * 2) * ringR,
        y: (i: number) => Math.sin((i / glyphs.length) * Math.PI * 2) * ringR,
        rotation: 0,
        scale: 1,
        opacity: 1,
        duration: 0.85,
        ease: "power3.out",
        stagger: { each: 0.035, from: "random" },
      })
      .to(q(".intro-ring"), { rotation: 50, duration: 1.1, ease: "power1.inOut" }, 0.35)
      .to(counter, { v: 72, duration: 1.3, ease: "power1.out", onUpdate: writeCounter }, 0)
      // Phase 2 – collapse into a flash.
      .to(glyphs, { x: 0, y: 0, scale: 0.2, opacity: 0, duration: 0.4, ease: "power3.in", stagger: 0.012 }, 1.05)
      .fromTo(q(".intro-flash"), { scale: 0, opacity: 0.9 }, { scale: 1.8, opacity: 0, duration: 0.6, ease: "power2.out" }, 1.45)
      // Phase 3 – the "I MNTC I" mark (mirrors PageTransition).
      .fromTo(q(".intro-bar--l"), { x: -120, opacity: 0 }, { x: 0, opacity: 1, duration: 0.22, ease: "power3.out" }, 1.45)
      .fromTo(q(".intro-bar--r"), { x: 120, opacity: 0 }, { x: 0, opacity: 1, duration: 0.22, ease: "power3.out" }, 1.45)
      .to(q(".intro-bar--l"), { x: -95, duration: 0.42, ease: "power4.inOut" }, 1.72)
      .to(q(".intro-bar--r"), { x: 95, duration: 0.42, ease: "power4.inOut" }, 1.72)
      .fromTo(q(".intro-text"), { width: 0, opacity: 0 }, { width: 170, opacity: 1, duration: 0.42, ease: "power4.inOut" }, 1.72)
      .fromTo(q(".intro-tagline"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 }, 1.95)
      .to(counter, { v: 92, duration: 0.6, onUpdate: writeCounter }, 1.4)
      .add(() => {
        if (ready) exit();
      }, 2.35);

    whenReady().then(() => {
      ready = true;
      if (main.time() >= 2.35) exit();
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
        <div className="intro-ring">
          {GLYPHS.map((g, i) => (
            <span key={g} className={`intro-glyph ${i % 2 ? "is-purple" : ""}`}>
              {g}
            </span>
          ))}
        </div>
        <div className="intro-flash" />
        <div className="intro-mark">
          <span className="intro-bar intro-bar--l">I</span>
          <span className="intro-text">MNTC</span>
          <span className="intro-bar intro-bar--r">I</span>
        </div>
        <div className="intro-tagline">Beyond Infinity</div>
        <div className="intro-counter">
          <span className="intro-counter-value">00</span>
          <span className="intro-counter-unit">%</span>
        </div>
        <div className="intro-skip">Click or press any key to skip</div>
      </div>
    </div>
  );
}
