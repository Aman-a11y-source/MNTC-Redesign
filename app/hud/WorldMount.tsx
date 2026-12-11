"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";
import { setWorld, world } from "@/app/world/store";

const World = dynamic(() => import("@/app/world/World"), { ssr: false });

/** If WebGL fails at runtime, drop to the 2D world instead of a blank screen. */
class Guard extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("3D world disabled:", err);
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Mounts the 3D world when the boot script allowed it; the 2D space shows otherwise. */
export default function WorldMount() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("world")) {
      setWorld({ intro: false, booted: true });
      return;
    }
    world.tier = matchMedia("(max-width: 767px), (pointer: coarse)").matches ? "low" : "high";
    setWorld({ intro: html.classList.contains("boot") });
    // Start the (large) 3D bundle once the page itself is interactive.
    const w = window as Window;
    if (typeof w.requestIdleCallback === "function") {
      const id = w.requestIdleCallback(() => setOn(true), { timeout: 600 });
      return () => w.cancelIdleCallback(id);
    }
    const id = setTimeout(() => setOn(true), 200);
    return () => clearTimeout(id);
  }, []);

  const fail = () => {
    document.documentElement.classList.remove("world");
    setOn(false);
    setWorld({ intro: false, booted: true });
  };

  return (
    <>
      <div className="space-2d only-2d" aria-hidden="true" />
      {on && (
        <Guard onFail={fail}>
          <World />
        </Guard>
      )}
      {/* dims the 3D scene behind reading sections (see data-dim in Station.tsx) */}
      <div className="world-dim only-3d" aria-hidden="true" />
    </>
  );
}
