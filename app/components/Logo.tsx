"use client";

import { useId } from "react";
import { LOGO_PATH, LOGO_VIEWBOX } from "./logoPath";

/**
 * The MNTC wordmark: cyan → ice → purple gradient, a light sheen that sweeps across every
 * few seconds, and (with `draw`) an outline that draws itself in before the fill appears.
 * Motion is switched off for visitors who prefer reduced motion (see .mntc-logo in globals.css).
 */
export default function Logo({
  width = 120,
  height = 36,
  draw = false,
  className = "",
}: {
  width?: number | string;
  height?: number | string;
  draw?: boolean;
  className?: string;
}) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const fill = `mntc-fill-${id}`;
  const sheen = `mntc-sheen-${id}`;
  return (
    <svg
      width={width}
      height={height}
      viewBox={LOGO_VIEWBOX}
      xmlns="http://www.w3.org/2000/svg"
      className={`mntc-logo ${draw ? "mntc-logo--draw" : ""} ${className}`}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={fill} x1="0" y1="0" x2="413" y2="136" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#00FFDF" />
          <stop offset="0.45" stopColor="#9FFFF3" />
          <stop offset="0.72" stopColor="#a78bfa" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
        <linearGradient id={sheen} x1="-160" y1="0" x2="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
          <animateTransform
            className="mntc-logo__sweep"
            attributeName="gradientTransform"
            type="translate"
            values="0 0; 600 0; 600 0"
            keyTimes="0; 0.25; 1"
            dur="6s"
            begin="1.6s"
            repeatCount="indefinite"
          />
        </linearGradient>
      </defs>
      <path className="mntc-logo__fill" d={LOGO_PATH} fill={`url(#${fill})`} />
      {draw && <path className="mntc-logo__line" d={LOGO_PATH} fill="none" stroke={`url(#${fill})`} strokeWidth="2" pathLength={1} />}
      <path className="mntc-logo__sheen" d={LOGO_PATH} fill={`url(#${sheen})`} />
    </svg>
  );
}
