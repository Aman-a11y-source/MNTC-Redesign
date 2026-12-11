"use client";

/**
 * TransitionLink
 * Internal link that plays the curtain animation (PageTransition) before navigating.
 * Falls back to normal <Link> behaviour for modified clicks (new tab / window),
 * external URLs and users who prefer reduced motion.
 */

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import React from "react";
import { prefersReducedMotion } from "../hooks/useMediaQuery";

export const CLOSE_MS = 650; // curtains slide IN
export const HOLD_MS = 950;  // logo reveal + pause
export const OPEN_MS = 650;  // curtains slide OUT

let navigating = false;

/**
 * Scroll to #id once it exists on the page (respects its scroll-margin), then keep it in
 * place for a moment while images and fonts above it finish loading and shift the layout.
 */
function scrollToHash(id: string, smooth: boolean) {
  const started = performance.now();
  let settledChecks = 0;
  const tick = () => {
    const el = document.getElementById(id);
    if (!el) {
      if (performance.now() - started < 4000) requestAnimationFrame(tick);
      return;
    }
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    const off = el.getBoundingClientRect().top - margin;
    if (Math.abs(off) > 2) el.scrollIntoView({ block: "start", behavior: smooth && settledChecks === 0 ? "smooth" : "auto" });
    // re-check a few times: content above the target may still be growing
    if (settledChecks++ < 10) window.setTimeout(tick, smooth && settledChecks === 1 ? 700 : 250);
  };
  requestAnimationFrame(tick);
}

type Props = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  onBeforeNavigate?: () => void;
  "data-index"?: number | string;
};

const normalize = (p: string) => (p.length > 1 && p.endsWith("/") ? p.slice(0, -1) : p) || "/";

export default function TransitionLink({ href, children, onBeforeNavigate, onClick, ...rest }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;

    // Let the browser handle new-tab / new-window / download clicks.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (/^(https?:|mailto:|tel:)/.test(href) || rest.target === "_blank") return;

    onBeforeNavigate?.();

    const [path, hash = ""] = href.split("#");
    const target = path || pathname;
    if (normalize(pathname) === normalize(target)) {
      e.preventDefault();
      if (hash) {
        window.history.pushState(null, "", `#${hash}`);
        scrollToHash(hash, !prefersReducedMotion());
      } else {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }
      return;
    }

    if (prefersReducedMotion()) {
      // no animation; still take care of #section links ourselves (see scrollToHash)
      if (hash) {
        e.preventDefault();
        router.push(href, { scroll: false });
        scrollToHash(hash, false);
      }
      return; // otherwise plain <Link> navigation
    }

    e.preventDefault();
    if (navigating) return;
    navigating = true;

    router.prefetch(href);
    window.dispatchEvent(new CustomEvent("pt:close"));
    window.setTimeout(() => {
      if (hash) {
        // Next's own hash scroll runs before the new page has settled and lands too far down;
        // scroll ourselves once the section is there.
        router.push(href, { scroll: false });
        scrollToHash(hash, false);
      } else {
        router.push(href);
      }
      navigating = false;
    }, CLOSE_MS + HOLD_MS);
  };

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
