"use client";

/**
 * The persistent 3D world behind every page.
 *
 * One <Canvas> lives for the whole visit. Pages register a station (see Station.tsx);
 * the camera flies along the ∞ path to it, then follows the page's scroll inside it.
 * Pointer events are read from document.body so the 3D scene stays interactive under the
 * see-through parts of the HTML (handlers use `throughHtml()` to ignore clicks on real UI).
 */

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, Vignette, ChromaticAberration, Noise } from "@react-three/postprocessing";
import type { ChromaticAberrationEffect } from "postprocessing";
import { CatmullRomCurve3, Vector2, Vector3, type Matrix4, type PerspectiveCamera } from "three";
import { setWorld, useWorld, world, type StationId } from "./store";
import { loopDelta, pathPoint, stationMatrix, STATION_T } from "./path";
import { POSES } from "./poses";
import { Nebula, Starfield, Track } from "./env";
import Origin from "./stations/Origin";
import Galaxy from "./stations/Galaxy";
import Closeup from "./stations/Closeup";
import Library from "./stations/Library";
import Archive from "./stations/Archive";
import Constellation from "./stations/Constellation";
import Void from "./stations/Void";

const SCENES: Record<StationId, React.ComponentType> = {
  origin: Origin,
  galaxy: Galaxy,
  closeup: Closeup,
  library: Library,
  archive: Archive,
  constellation: Constellation,
  void: Void,
};
const IDS = Object.keys(SCENES) as StationId[];


const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// ───────────────────────── camera ─────────────────────────

interface Flight {
  curve: CatmullRomCurve3;
  start: number;
  dur: number;
  fromLook: Vector3;
}

function CameraRig({ matrices, onFlight }: { matrices: Record<StationId, Matrix4>; onFlight: (speed: number) => void }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const r = useRef({
    station: null as StationId | null,
    flight: null as Flight | null,
    pos: new Vector3(0, 320, 140),
    look: new Vector3(),
    smooth: 0,
    placed: false,
  });
  const tmp = useMemo(() => ({ pos: new Vector3(), look: new Vector3(), a: new Vector3(), b: new Vector3(), right: new Vector3(), up: new Vector3() }), []);

  useFrame((state, dt) => {
    const R = r.current;
    const now = state.clock.elapsedTime;
    const st = world.station;
    const aspect = size.width / Math.max(1, size.height);

    // Before the first station (or while the intro loader runs): circle high above the ∞.
    if (!st || (world.intro && !world.booted)) {
      R.pos.set(Math.sin(now * 0.06) * 90, 320, Math.cos(now * 0.06) * 150);
      R.look.set(0, 0, 0);
      world.cam.x = R.pos.x;
      world.cam.y = R.pos.y;
      world.cam.z = R.pos.z;
      camera.position.copy(R.pos);
      camera.lookAt(R.look);
      return;
    }

    R.smooth += (world.scroll - R.smooth) * (1 - Math.exp(-dt * 5));
    POSES[st](R.smooth, tmp.pos, tmp.look, aspect);
    tmp.pos.applyMatrix4(matrices[st]);
    tmp.look.applyMatrix4(matrices[st]);

    if (st !== R.station) {
      if (!R.placed && !world.intro) {
        // Repeat visit: start right at the station.
        R.pos.copy(tmp.pos);
        R.look.copy(tmp.look);
      } else {
        const pts = [R.pos.clone()];
        const up = new Vector3(0, 16, 0);
        let dur = 3.4;
        if (R.station) {
          const tA = STATION_T[R.station];
          const d = loopDelta(tA, STATION_T[st]);
          const n = Math.max(2, Math.ceil(Math.abs(d) / 0.3));
          for (let i = 0; i <= n; i++) pts.push(pathPoint(tA + (d * i) / n).add(up));
          dur = Math.min(3.6, 1.9 + Math.abs(d) * 0.55);
        }
        pts.push(new Vector3(0, 7, 34).applyMatrix4(matrices[st]), tmp.pos.clone());
        R.flight = { curve: new CatmullRomCurve3(pts, false, "centripetal", 0.5), start: now, dur, fromLook: R.look.clone() };
        setWorld({ flying: true });
      }
      R.station = st;
      R.placed = true;
      R.smooth = world.scroll;
    }

    if (R.flight) {
      const F = R.flight;
      const u = Math.min(1, (now - F.start) / F.dur);
      const e = easeInOut(u);
      F.curve.getPointAt(e, tmp.a);
      F.curve.getPointAt(Math.min(1, e + 0.035), tmp.b);
      R.pos.copy(tmp.a).lerp(tmp.pos, smoothstep(0.86, 1, e));
      R.look.copy(F.fromLook).lerp(tmp.b, smoothstep(0, 0.22, e)).lerp(tmp.look, smoothstep(0.68, 1, e));
      onFlight(Math.sin(u * Math.PI));
      if (u >= 1) {
        R.flight = null;
        onFlight(0);
        setWorld({ flying: false });
      }
    } else {
      const k = 1 - Math.exp(-dt * 4);
      R.pos.lerp(tmp.pos, k);
      R.look.lerp(tmp.look, k);
    }

    world.cam.x = R.pos.x;
    world.cam.y = R.pos.y;
    world.cam.z = R.pos.z;
    // Gentle pointer parallax (desktop).
    camera.position.copy(R.pos);
    camera.lookAt(R.look);
    if (world.tier === "high" && !R.flight) {
      tmp.right.setFromMatrixColumn(camera.matrix, 0);
      tmp.up.setFromMatrixColumn(camera.matrix, 1);
      camera.position.addScaledVector(tmp.right, world.pointer.x * 0.6).addScaledVector(tmp.up, world.pointer.y * 0.35);
      camera.lookAt(R.look);
    }
  });

  return null;
}

/**
 * On wide screens the headline sits on the left, so the station's main object is shifted to
 * the right of the frame (a lens shift: the camera still looks straight at it).
 */
const FOCUS_SHIFT: Partial<Record<StationId, (p: number) => number>> = {
  origin: (p) => 0.2 * Math.max(0, 1 - p * 10),
  galaxy: () => 0.2,
  library: (p) => 0.2 * Math.max(0, 1 - p * 3),
  constellation: () => 0.2,
  void: () => 0.2,
  archive: (p) => 0.18 * Math.max(0, 1 - p * 8),
};

function LensShift() {
  useFrame((state, dt) => {
    const camera = state.camera as PerspectiveCamera;
    const size = state.size;
    const aspect = size.width / size.height;
    const f = world.station && aspect > 1.15 ? (FOCUS_SHIFT[world.station]?.(world.scroll) ?? 0) : 0;
    // fraction of the screen width → film offset (see PerspectiveCamera.updateProjectionMatrix)
    const target = -2 * f * camera.getFilmWidth() * Math.tan((camera.fov * Math.PI) / 360) * aspect;
    const next = camera.filmOffset + (target - camera.filmOffset) * (1 - Math.exp(-dt * 2.5));
    if (Math.abs(next - camera.filmOffset) > 1e-4) {
      camera.filmOffset = next;
      camera.updateProjectionMatrix();
    }
  });
  return null;
}

// ───────────────────────── post effects ─────────────────────────

function Effects({ speed }: { speed: React.RefObject<number> }) {
  const ca = useRef<ChromaticAberrationEffect>(null);
  const offset = useMemo(() => new Vector2(0, 0), []);
  useFrame(() => {
    const s = speed.current ?? 0;
    offset.set(0.0004 + s * 0.006, 0.0004 + s * 0.004);
    if (ca.current) ca.current.offset = offset;
  });
  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.55} luminanceSmoothing={0.25} />
      <ChromaticAberration ref={ca} offset={offset} radialModulation modulationOffset={0.25} />
      <Vignette offset={0.25} darkness={0.78} />
      <Noise opacity={0.035} premultiply />
    </EffectComposer>
  );
}

// ───────────────────────── world ─────────────────────────

function FirstFrame() {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(() => setWorld({ ready: true }));
  });
  return null;
}

/** The current station is mounted, plus the one being left until the flight is over. */
function Stations({ matrices }: { matrices: Record<StationId, Matrix4> }) {
  const station = useWorld((w) => w.station);
  const [live, setLive] = useState<StationId[]>([]);
  const [seen, setSeen] = useState<StationId | null>(null);
  if (station !== seen) {
    // Adjusting state while rendering (React's pattern for "state derived from a changing prop").
    setSeen(station);
    if (station) setLive((l) => [...new Set([...l.slice(-1), station])]);
  }
  useEffect(() => {
    if (!station) return;
    const id = window.setTimeout(() => setLive([station]), 4200);
    return () => window.clearTimeout(id);
  }, [station]);

  return (
    <>
      {live.map((id) => {
        const Scene = SCENES[id];
        return (
          <group key={id} matrix={matrices[id]} matrixAutoUpdate={false}>
            <Suspense fallback={null}>
              <Scene />
            </Suspense>
          </group>
        );
      })}
    </>
  );
}

export default function World() {
  const tier = world.tier;
  const matrices = useMemo(() => Object.fromEntries(IDS.map((id) => [id, stationMatrix(id)])) as Record<StationId, Matrix4>, []);
  const speed = useRef(0);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      world.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      world.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <Canvas
      className="world-canvas"
      style={{ position: "fixed", inset: 0, zIndex: 0 }}
      dpr={tier === "high" ? [1, 1.75] : [1, 1.25]}
      gl={{ antialias: false, powerPreference: "high-performance", alpha: false, stencil: false }}
      camera={{ fov: 50, near: 0.1, far: 2600, position: [0, 320, 140] }}
      flat
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
    >
      <color attach="background" args={["#05040a"]} />
      <fog attach="fog" args={["#05040a", 60, 420]} />
      <ambientLight intensity={0.4} />
      <Starfield count={tier === "high" ? 7000 : 3000} />
      <Nebula />
      <Track flow={tier === "high" ? 2400 : 900} />
      <Stations matrices={matrices} />
      <CameraRig matrices={matrices} onFlight={(s) => (speed.current = s)} />
      <LensShift />
      <FirstFrame />
      {tier === "high" && <Effects speed={speed} />}
    </Canvas>
  );
}
