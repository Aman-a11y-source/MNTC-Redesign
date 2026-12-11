"use client";

/**
 * TransitionLink
 * Internal link that plays the page transition (PageTransition) before navigating.
 * Falls back to normal <Link> behaviour for modified clicks (new tab / window),
 * external URLs and users who prefer reduced motion.
 */

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import React from "react";
import { prefersReducedMotion } from "../hooks/useMediaQuery";
import { scrollToY } from "../lib/motion";

export const CLOSE_MS = 650; // cover animation
export const HOLD_MS = 950;  // "I MNTC I" mark + pause
export const OPEN_MS = 800;  // reveal animation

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
      scrollToY(0, prefersReducedMotion());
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
