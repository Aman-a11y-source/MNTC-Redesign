"use client";

import { useEffect } from "react";
import { FINE_POINTER, REDUCED_MOTION, useMediaQuery } from "../hooks/useMediaQuery";
import { startSmoothScroll } from "../lib/motion";

/** Weighted wheel scrolling for mouse / trackpad users. Touch and reduced-motion stay native. */
export default function SmoothScroll() {
  const fine = useMediaQuery(FINE_POINTER);
  const reduced = useMediaQuery(REDUCED_MOTION);
  useEffect(() => (fine && !reduced ? startSmoothScroll() : undefined), [fine, reduced]);
  return null;
}
