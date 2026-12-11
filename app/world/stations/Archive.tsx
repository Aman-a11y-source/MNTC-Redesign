"use client";

/**
 * ARCHIVE (/about). A tunnel of rings, one per year since 2004, that the camera flies through
 * while scrolling. Years with events carry their names. At the entrance float the three values:
 * Mission (a sphere), Vision (a torus, ∞) and Values (a tetrahedron).
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, Color, type Group, type Mesh } from "three";
import { clubTimeline } from "@/app/lib/timeline";
import { ARCHIVE_RING_GAP, ARCHIVE_RINGS_START } from "../poses";
import { dotTexture, useTextTexture, seeded } from "../kit";

const rnd = seeded(23);

const CYAN = new Color("#00ffdf");
const VIOLET = new Color("#7c3aed");

function Ring({ i, year, notes, total }: { i: number; year: number; notes: string[]; total: number }) {
  const ref = useRef<Mesh>(null);
  const color = useMemo(() => CYAN.clone().lerp(VIOLET, i / Math.max(1, total - 1)), [i, total]);
  const big = notes.length > 0;
  const label = useTextTexture(String(year), { font: "display", weight: 800, px: 120, color: big ? "#ededf7" : "#6b6890" });
  const note = useTextTexture(notes.slice(0, 3).join("\n") || " ", { font: "mono", weight: 500, px: 40, color: "#9ffff3", align: "left" });
  const z = ARCHIVE_RINGS_START - i * ARCHIVE_RING_GAP;
  useFrame((s) => {
    if (ref.current) ref.current.rotation.z = s.clock.elapsedTime * (i % 2 ? 0.05 : -0.05);
  });
  const side = i % 2 ? 1 : -1;
  return (
    <group position={[0, 0, z]}>
      <mesh ref={ref}>
        <torusGeometry args={[6, big ? 0.045 : 0.02, 8, 180]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <mesh position={[side * 3.6, 3.4, 0]}>
        <planeGeometry args={[label.aspect * (big ? 1.1 : 0.7), big ? 1.1 : 0.7]} />
        <meshBasicMaterial map={label.tex} transparent depthWrite={false} />
      </mesh>
      {big && (
        <mesh position={[side * 3.6 + (side > 0 ? -0.2 : 0.2), 2.1 - 0.17 * Math.min(3, notes.length), 0]}>
          <planeGeometry args={[note.aspect * 0.34 * Math.min(3, notes.length), 0.34 * Math.min(3, notes.length)]} />
          <meshBasicMaterial map={note.tex} transparent depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}

function Solid({ kind, x, color, label }: { kind: "sphere" | "torus" | "tetra"; x: number; color: string; label: string }) {
  const ref = useRef<Group>(null);
  const t = useTextTexture(label, { font: "mono", weight: 600, px: 56, color: "#ededf7", letterSpacing: 10 });
  useFrame((s, dt) => {
    const g = ref.current;
    if (!g) return;
    g.rotation.y += dt * 0.4;
    g.rotation.x = Math.sin(s.clock.elapsedTime * 0.5 + x) * 0.4;
    g.position.y = 0.6 + Math.sin(s.clock.elapsedTime * 0.8 + x) * 0.25;
  });
  return (
    <group position={[x * 0.75, 2.6, -8]}>
      <group ref={ref}>
        <mesh>
          {kind === "sphere" && <icosahedronGeometry args={[1.3, 2]} />}
          {kind === "torus" && <torusKnotGeometry args={[0.9, 0.22, 120, 12, 2, 3]} />}
          {kind === "tetra" && <tetrahedronGeometry args={[1.5, 0]} />}
          <meshBasicMaterial color={color} wireframe toneMapped={false} />
        </mesh>
      </group>
      <mesh position={[0, -1.9, 0]}>
        <planeGeometry args={[t.aspect * 0.3, 0.3]} />
        <meshBasicMaterial map={t.tex} transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function TunnelDust({ length }: { length: number }) {
  const pos = useMemo(() => {
    const n = 2500, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const t = rnd() * Math.PI * 2, r = 7 + rnd() * 6;
      a.set([Math.cos(t) * r, Math.sin(t) * r, ARCHIVE_RINGS_START + 10 - rnd() * length], i * 3);
    }
    return a;
  }, [length]);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial map={dotTexture()} size={0.18} color="#a78bfa" transparent depthWrite={false} blending={AdditiveBlending} />
    </points>
  );
}

export default function Archive() {
  const marks = useMemo(() => clubTimeline(), []);
  return (
    <>
      <Solid kind="sphere" x={-5.5} color="#00ffdf" label="MISSION" />
      <Solid kind="torus" x={0} color="#a78bfa" label="VISION" />
      <Solid kind="tetra" x={5.5} color="#9ffff3" label="VALUES" />
      {marks.map((m, i) => (
        <Ring key={m.year} i={i} year={m.year} notes={m.notes} total={marks.length} />
      ))}
      <TunnelDust length={marks.length * ARCHIVE_RING_GAP + 20} />
    </>
  );
}
