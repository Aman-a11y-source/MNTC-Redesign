"use client";

import React, { useEffect, useRef } from "react";
import { FINE_POINTER, REDUCED_MOTION, useMediaQuery } from "../hooks/useMediaQuery";

interface DotGridProps {
  dotSize?: number;
  gap?: number;
  dotColor?: string;
  hoverColor?: string;
  hoverRadius?: number;
  className?: string;
}

/**
 * Cursor-reactive dot field. Dots near the pointer brighten to the accent colour and
 * drift away slightly. Redraws only while something is changing, pauses off-screen,
 * and is disabled on touch devices / small screens / reduced motion.
 */
export const DotGrid: React.FC<DotGridProps> = ({
  dotSize = 1.5,
  gap = 32,
  dotColor = "rgba(255, 255, 255, 0.12)",
  hoverColor = "#00FFDF",
  hoverRadius = 140,
  className = "",
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const finePointer = useMediaQuery(FINE_POINTER);
  const reduced = useMediaQuery(REDUCED_MOTION);
  const wide = useMediaQuery("(min-width: 1024px)");
  const enabled = finePointer && wide && !reduced;

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const mouse = { x: -9999, y: -9999 };
    const eased = { x: -9999, y: -9999, strength: 0 };
    let targetStrength = 0;
    let raf = 0;
    let visible = true;
    let w = 0;
    let h = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      w = parent?.clientWidth ?? window.innerWidth;
      h = parent?.clientHeight ?? window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      schedule();
    };

    const draw = () => {
      raf = 0;
      // Ease the hover point + intensity for a soft, trailing feel.
      if (eased.x < -9000) {
        eased.x = mouse.x;
        eased.y = mouse.y;
      }
      eased.x += (mouse.x - eased.x) * 0.18;
      eased.y += (mouse.y - eased.y) * 0.18;
      eased.strength += (targetStrength - eased.strength) * 0.12;

      ctx.clearRect(0, 0, w, h);
      const cols = Math.ceil(w / gap) + 1;
      const rows = Math.ceil(h / gap) + 1;

      ctx.fillStyle = dotColor;
      ctx.beginPath();
      const hot: [number, number, number, number][] = [];
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = i * gap;
          const y = j * gap;
          const dx = eased.x - x;
          const dy = eased.y - y;
          const dist = Math.hypot(dx, dy);
          if (dist < hoverRadius && eased.strength > 0.01) {
            const f = ((hoverRadius - dist) / hoverRadius) * eased.strength;
            hot.push([x - dx * 0.12 * f, y - dy * 0.12 * f, dotSize + 2 * f, f]);
          } else {
            ctx.moveTo(x + dotSize, y);
            ctx.arc(x, y, dotSize, 0, Math.PI * 2);
          }
        }
      }
      ctx.fill();

      ctx.fillStyle = hoverColor;
      for (const [x, y, r, f] of hot) {
        ctx.globalAlpha = 0.35 + 0.65 * f;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      const settling =
        Math.abs(mouse.x - eased.x) > 0.5 ||
        Math.abs(mouse.y - eased.y) > 0.5 ||
        Math.abs(targetStrength - eased.strength) > 0.01;
      if (settling) schedule();
    };

    function schedule() {
      if (!raf && visible) raf = requestAnimationFrame(draw);
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      targetStrength = mouse.y >= 0 && mouse.y <= r.height ? 1 : 0;
      schedule();
    };
    const onLeave = () => {
      targetStrength = 0;
      schedule();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    });
    io.observe(canvas);

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    resize();

    return () => {
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(raf);
    };
  }, [enabled, dotSize, gap, dotColor, hoverColor, hoverRadius]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      style={{ mixBlendMode: "screen" }}
    />
  );
};

export default DotGrid;
