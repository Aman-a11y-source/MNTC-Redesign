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

    const target = href.split("#")[0] || pathname;
    if (normalize(pathname) === normalize(target)) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      return;
    }

    if (prefersReducedMotion()) return; // plain <Link> navigation

    e.preventDefault();
    if (navigating) return;
    navigating = true;

    router.prefetch(href);
    window.dispatchEvent(new CustomEvent("pt:close"));
    window.setTimeout(() => {
      router.push(href);
      navigating = false;
    }, CLOSE_MS + HOLD_MS);
  };

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
