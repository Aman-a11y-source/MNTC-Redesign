"use client";

/**
 * EVENT GALAXY (/events). Every event poster floats in a spiral galaxy, one arm per category
 * (in the category's colour), newest nearest the core. Filters and search from the page dim and
 * push away non-matching posters; the "timeline" view lines them up by date instead.
 * Click a poster to open its page.
 */

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, Color, Vector3, type Group, type Mesh, type MeshBasicMaterial, type ShaderMaterial, Quaternion } from "three";
import { eventsList } from "@/app/events/eventsData";
import { CATEGORY_META, CATEGORY_ORDER, eventYear, formatDate, sortByDateDesc, type EventItem } from "@/app/lib/events";
import { matchesEvent, type EventView } from "@/app/lib/eventFilter";
import { hoverProps, navigate, throughHtml, useLazyTexture, useTextTexture, seeded, PHOTO_TINT } from "../kit";
import { texUrl } from "../textures";
import { param, useWorld } from "../store";

const rnd = seeded(53);

const CENTER = new Vector3(0, 0, -34);

function galaxySlots() {
  const slots = new Map<string, Vector3>();
  CATEGORY_ORDER.forEach((cat, arm) => {
    const list = sortByDateDesc(eventsList.filter((e) => e.category === cat));
    list.forEach((e, k) => {
      const r = 6 + k * 3.4 + arm * 0.6;
      const a = (arm / CATEGORY_ORDER.length) * Math.PI * 2 + r * 0.16;
      slots.set(e.id, new Vector3(Math.cos(a) * r, (rnd() - 0.5) * 1.5, Math.sin(a) * r).add(CENTER));
    });
  });
  return slots;
}

function timelineSlots() {
  const slots = new Map<string, Vector3>();
  const list = [...eventsList].sort((a, b) => a.date.localeCompare(b.date));
  list.forEach((e, i) => slots.set(e.id, new Vector3((i - (list.length - 1) / 2) * 3.6, (i % 2 ? 1 : -1) * 1.4, -30)));
  return { slots, list };
}

// ───────────────────────── dust ─────────────────────────

const DUST_VERT = /* glsl */ `
attribute vec3 aColor; attribute float aSize;
uniform float uTime; uniform float uPx; uniform float uFade;
varying vec3 vColor; varying float vA;
void main() {
  vec3 p = position;
  float r = length(p.xz);
  float a = atan(p.z, p.x) + uTime * (0.08 / (0.4 + r * 0.06));
  p.xz = vec2(cos(a), sin(a)) * r;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPx * aSize * (20.0 / -mv.z);
  vColor = aColor; vA = uFade;
}`;
const DUST_FRAG = /* glsl */ `
varying vec3 vColor; varying float vA;
void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(vColor, smoothstep(0.5, 0.0, d) * 0.7 * vA); }`;

function Dust({ fade }: { fade: number }) {
  const mat = useRef<ShaderMaterial>(null);
  const data = useMemo(() => {
    const n = 9000;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n);
    const tones = CATEGORY_ORDER.map((c) => new Color(CATEGORY_META[c].tone));
    for (let i = 0; i < n; i++) {
      const arm = i % tones.length;
      const r = Math.pow(rnd(), 0.6) * 30 + 0.5;
      const a = (arm / tones.length) * Math.PI * 2 + r * 0.16 + (rnd() - 0.5) * (0.9 - r * 0.012);
      pos.set([Math.cos(a) * r, (rnd() - 0.5) * (2.2 - r * 0.05), Math.sin(a) * r], i * 3);
      const c = tones[arm].clone().lerp(new Color("#ffffff"), rnd() * 0.35 * (1 - r / 32));
      col.set([c.r, c.g, c.b], i * 3);
      size[i] = 0.4 + rnd() * 1.2;
    }
    return { pos, col, size };
  }, []);
  useFrame((s) => {
    const u = mat.current?.uniforms;
    if (!u) return;
    u.uTime.value = s.clock.elapsedTime;
    u.uFade.value += (fade - u.uFade.value) * 0.05;
  });
  return (
    <points position={CENTER} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
        <bufferAttribute attach="attributes-aColor" args={[data.col, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[data.size, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        vertexShader={DUST_VERT}
        fragmentShader={DUST_FRAG}
        uniforms={{ uTime: { value: 0 }, uPx: { value: Math.min(window.devicePixelRatio, 2) * 2 }, uFade: { value: 1 } }}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

// ───────────────────────── posters ─────────────────────────

function Poster({ e, target, match, spin }: { e: EventItem; target: Vector3; match: boolean; spin: number }) {
  const tex = useLazyTexture(texUrl(e.image));
  const ref = useRef<Mesh>(null);
  const mat = useRef<MeshBasicMaterial>(null);
  const [over, setOver] = useState(false);
  const camera = useThree((s) => s.camera);
  const pos = useRef(target.clone());
  const tmp = useMemo(() => new Vector3(), []);
  const face = useMemo(() => new Quaternion(), []);
  const img = tex?.image as HTMLImageElement | undefined;
  const aspect = img ? img.width / img.height : 0.75;

  useFrame((s, dt) => {
    const m = ref.current;
    if (!m) return;
    const k = 1 - Math.exp(-dt * 3);
    // rotate galaxy slots around the core
    tmp.copy(target).sub(CENTER).applyAxisAngle(new Vector3(0, 1, 0), spin * s.clock.elapsedTime).add(CENTER);
    if (!match) tmp.sub(CENTER).multiplyScalar(1.35).add(CENTER).add(new Vector3(0, -2, 0));
    pos.current.lerp(tmp, k);
    m.position.copy(pos.current);
    // face the camera: its world rotation, expressed in this station's (rotated) space
    m.parent?.getWorldQuaternion(face).invert();
    face.multiply(camera.quaternion);
    m.quaternion.slerp(face, 1 - Math.exp(-dt * 6));
    const sc = (match ? 1 : 0.55) * (over ? 1.3 : 1);
    m.scale.setScalar(m.scale.x + (sc - m.scale.x) * (1 - Math.exp(-dt * 8)));
    if (mat.current) mat.current.opacity += ((match ? 1 : 0.14) - mat.current.opacity) * k;
  });

  return (
    <mesh
      ref={ref}
      onClick={(ev) => {
        if (!throughHtml(ev) || !match) return;
        ev.stopPropagation();
        navigate(`/events/${e.id}`);
      }}
      {...hoverProps(`${e.title} · ${formatDate(e)}`, setOver)}
    >
      <planeGeometry args={[3.4 * aspect, 3.4]} />
      <meshBasicMaterial key={tex ? "tex" : "none"} ref={mat} map={tex} color={tex ? PHOTO_TINT : CATEGORY_META[e.category].tone} transparent toneMapped={false} />
    </mesh>
  );
}

function YearLabel({ year, x }: { year: number; x: number }) {
  const t = useTextTexture(String(year), { font: "mono", weight: 600, px: 64, color: "#9ffff3", letterSpacing: 6 });
  return (
    <mesh position={[x, -4.2, -30]}>
      <planeGeometry args={[t.aspect * 0.55, 0.55]} />
      <meshBasicMaterial map={t.tex} transparent depthWrite={false} />
    </mesh>
  );
}

export default function Galaxy() {
  // Re-render on param changes from the page (filters, search, view).
  useWorld((w) => w.params);
  const cat = param<string>("cat", "all") as Parameters<typeof matchesEvent>[1];
  const q = param("q", "");
  const view = param<EventView>("view", "galaxy");
  const galaxy = useMemo(() => galaxySlots(), []);
  const timeline = useMemo(() => timelineSlots(), []);
  const core = useRef<Group>(null);
  useFrame((s) => {
    if (core.current) core.current.scale.setScalar(1 + Math.sin(s.clock.elapsedTime * 2) * 0.06);
  });

  const years = useMemo(() => {
    const seen = new Map<number, number>();
    timeline.list.forEach((e, i) => {
      if (!seen.has(eventYear(e))) seen.set(eventYear(e), (i - (timeline.list.length - 1) / 2) * 3.6);
    });
    return [...seen];
  }, [timeline]);

  return (
    <>
      <Dust fade={view === "galaxy" ? 1 : 0.25} />
      <group ref={core} position={CENTER}>
        <mesh>
          <sphereGeometry args={[1.3, 32, 32]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
        <pointLight color="#00ffdf" intensity={80} distance={40} />
      </group>
      {eventsList.map((e) => (
        <Poster
          key={e.id}
          e={e}
          target={(view === "galaxy" ? galaxy : timeline.slots).get(e.id)!}
          match={matchesEvent(e, cat, q)}
          spin={view === "galaxy" ? 0.03 : 0}
        />
      ))}
      {view === "timeline" && years.map(([y, x]) => <YearLabel key={y} year={y} x={x} />)}
    </>
  );
}
