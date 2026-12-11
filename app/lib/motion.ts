"use client";

/**
 * Shared motion state, driven by GSAP's single ticker (one rAF for everything).
 *
 * - `scrollVelocity()`: smoothed scroll speed in px per frame (negative = scrolling up).
 *   Works for wheel, touch, keyboard and scrollbar scrolling.
 * - `startSmoothScroll()`: weighted wheel scrolling (Lenis-style) for mouse users. The page
 *   still scrolls natively, so ScrollTrigger, anchors and `position: sticky` keep working.
 * - `scrollToY()`: animated scroll that goes through the smooth scroller when it's on.
 */

import { gsap } from "gsap";

const LOCK_CLASSES = ["menu-open", "dg-scroll-lock"];
const isLocked = () => LOCK_CLASSES.some((c) => document.body.classList.contains(c));

// ───────────────────────── scroll velocity ─────────────────────────

let velocity = 0;
let lastY = 0;
let velocityRunning = false;

function trackVelocity() {
  const y = window.scrollY;
  const raw = y - lastY;
  lastY = y;
  // Ease towards the raw speed; decays back to 0 when scrolling stops.
  velocity += (raw - velocity) * 0.18;
  if (Math.abs(velocity) < 0.01) velocity = 0;
}

export function scrollVelocity() {
  if (!velocityRunning && typeof window !== "undefined") {
    velocityRunning = true;
    lastY = window.scrollY;
    gsap.ticker.add(trackVelocity);
  }
  return velocity;
}

// ───────────────────────── smooth wheel scrolling ─────────────────────────

let smoothOn = false;
let target = 0;
let current = 0;
let lastSet = -1;
let animating = false;

const maxScroll = () => document.documentElement.scrollHeight - window.innerHeight;

/** True when an element under the pointer can still scroll by itself in that direction. */
function nestedCanScroll(el: Element | null, dy: number): boolean {
  for (let n = el; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
    if ((n as HTMLElement).dataset?.smoothPrevent !== undefined) return true;
    const style = getComputedStyle(n);
    if (!/(auto|scroll|overlay)/.test(style.overflowY) || n.scrollHeight <= n.clientHeight + 1) continue;
    if (dy < 0 ? n.scrollTop > 0 : n.scrollTop + n.clientHeight < n.scrollHeight - 1) return true;
  }
  return false;
}

function step(_t: number, dtMs: number) {
  if (!animating) return;
  // Frame-rate independent ease: covers ~90% of the distance in about 0.25 s.
  const k = 1 - Math.exp(-dtMs / 110);
  current += (target - current) * k;
  if (Math.abs(target - current) < 0.5) {
    current = target;
    animating = false;
  }
  lastSet = Math.round(current);
  window.scrollTo({ top: current, behavior: "instant" });
}

function onWheel(e: WheelEvent) {
  if (e.defaultPrevented || e.ctrlKey || isLocked()) return;
  let dy = e.deltaY;
  if (Math.abs(e.deltaX) > Math.abs(dy)) return; // horizontal: leave it to the page (flipbook etc.)
  if (e.deltaMode === 1) dy *= 16;
  else if (e.deltaMode === 2) dy *= window.innerHeight;
  if (nestedCanScroll(e.target as Element, dy)) return;

  e.preventDefault();
  if (!animating) current = target = window.scrollY;
  target = Math.max(0, Math.min(maxScroll(), target + dy));
  animating = true;
}

function onNativeScroll() {
  // Keyboard, scrollbar drag, anchor jumps or another script moved the page: follow it.
  if (Math.abs(window.scrollY - lastSet) > 2) {
    animating = false;
    current = target = window.scrollY;
  }
}

export function startSmoothScroll() {
  if (smoothOn) return () => {};
  smoothOn = true;
  current = target = window.scrollY;
  document.documentElement.classList.add("smooth-scroll");
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("scroll", onNativeScroll, { passive: true });
  gsap.ticker.add(step);
  return () => {
    smoothOn = false;
    animating = false;
    document.documentElement.classList.remove("smooth-scroll");
    window.removeEventListener("wheel", onWheel);
    window.removeEventListener("scroll", onNativeScroll);
    gsap.ticker.remove(step);
  };
}

/** Scroll the window to `y`, smoothly unless `instant`. */
export function scrollToY(y: number, instant = false) {
  if (instant) {
    animating = false;
    window.scrollTo({ top: y, behavior: "instant" });
    current = target = window.scrollY;
    return;
  }
  if (smoothOn) {
    if (!animating) current = window.scrollY;
    target = Math.max(0, Math.min(maxScroll(), y));
    animating = true;
    return;
  }
  window.scrollTo({ top: y, behavior: "smooth" });
}
