"use client";

/**
 * ORIGIN (home). Along the station, in scroll order:
 *  - the living core: particles morphing between real mathematical objects (click to morph);
 *  - three monoliths for the pillars (Maths / Tech / Design);
 *  - a helix of club photos the camera flies through (click one to open it);
 *  - the ∞ gate at the end.
 */

import { useMemo, useRef, useState } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import { AdditiveBlending, DoubleSide, type Group, type Mesh, type MeshBasicMaterial, type ShaderMaterial } from "three";
import { hoverProps, throughHtml, useLazyTexture, useTextTexture, seeded, PHOTO_TINT } from "../kit";
import { texUrl } from "../textures";
import { world } from "../store";
import { GALLERY } from "../content";

const rnd = seeded(71);

// ───────────────────────── particle core ─────────────────────────

export const SHAPES = ["Lorenz attractor", "Lemniscate of Bernoulli", "Möbius strip", "Trefoil knot", "Fibonacci sphere"];

const rand = (a = -1, b = 1) => a + rnd() * (b - a);

function shapes(n: number): Float32Array[] {
  const lor = new Float32Array(n * 3), lem = new Float32Array(n * 3), mob = new Float32Array(n * 3), tre = new Float32Array(n * 3), fib = new Float32Array(n * 3);
  let x = 0.1, y = 0, z = 0;
  const step = () => {
    const dx = 10 * (y - x), dy = x * (28 - z) - y, dz = x * y - (8 / 3) * z;
    x += dx * 0.004; y += dy * 0.004; z += dz * 0.004;
  };
  for (let i = 0; i < 2000; i++) step();
  const phi = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    step(); step(); step();
    lor.set([x / 22, (z - 24) / 22, y / 22], i * 3);

    const t = rnd() * Math.PI * 2, d = 1 + Math.sin(t) ** 2, r = 0.13 * Math.sqrt(rnd()), a = rnd() * Math.PI * 2;
    lem.set([(1.35 * Math.cos(t)) / d, (1.35 * Math.sin(t) * Math.cos(t)) / d + Math.cos(a) * r * 0.6, Math.sin(a) * r], i * 3);

    const u = rnd() * Math.PI * 2, v = rand() * 0.55, w = 1 + (v / 2) * Math.cos(u / 2);
    const px = w * Math.cos(u), py = w * Math.sin(u), pz = (v / 2) * Math.sin(u / 2);
    mob.set([px * 0.95, (py * 0.5 + pz * 0.86) * 0.95, (-py * 0.86 + pz * 0.5) * 0.95], i * 3);

    const s = rnd() * Math.PI * 2, rr = 0.09 * Math.sqrt(rnd()), b = rnd() * Math.PI * 2;
    tre.set([(Math.sin(s) + 2 * Math.sin(2 * s)) / 3 + Math.cos(b) * rr, (Math.cos(s) - 2 * Math.cos(2 * s)) / 3 + Math.sin(b) * rr, -Math.sin(3 * s) / 3 + rand() * rr], i * 3);

    const fy = 1 - (i / (n - 1)) * 2, fr = Math.sqrt(1 - fy * fy), th = phi * i;
    fib.set([Math.cos(th) * fr * 0.95, fy * 0.95, Math.sin(th) * fr * 0.95], i * 3);
  }
  return [lor, lem, mob, tre, fib];
}

const CORE_VERT = /* glsl */ `
attribute vec3 a0; attribute vec3 a1; attribute vec3 a2; attribute vec3 a3; attribute vec3 a4; attribute vec4 aRand;
uniform float uFrom, uTo, uT, uTime, uPulse, uPx, uAssemble;
varying vec3 vColor; varying float vAlpha;
vec3 shape(float i) { if (i < 0.5) return a0; if (i < 1.5) return a1; if (i < 2.5) return a2; if (i < 3.5) return a3; return a4; }
void main() {
  float p = smoothstep(0.0, 1.0, clamp(uT * 1.6 - aRand.x * 0.6, 0.0, 1.0));
  vec3 j = aRand.yzw - 0.5;
  vec3 pos = mix(shape(uFrom), shape(uTo), p);
  pos += j * sin(p * 3.14159) * 0.9;
  pos += j * 0.015 * sin(uTime * 1.3 + aRand.x * 40.0);
  pos *= 1.0 + uPulse * (0.25 + aRand.x * 0.5);
  pos = mix(j * vec3(9.0, 6.0, 9.0), pos, uAssemble);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPx * (0.5 + aRand.y) * (14.0 / -mv.z);
  vec3 cyan = vec3(0.0, 1.0, 0.875), violet = vec3(0.486, 0.227, 0.929), ice = vec3(0.62, 1.0, 0.95);
  vColor = mix(cyan, violet, smoothstep(0.1, 0.9, aRand.z * 0.7 + (pos.x + 1.0) * 0.2));
  if (aRand.w > 0.97) vColor = ice;
  vAlpha = 0.45 + aRand.y * 0.55;
}`;
const CORE_FRAG = /* glsl */ `
varying vec3 vColor; varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  gl_FragColor = vec4(vColor, smoothstep(0.5, 0.0, d) * vAlpha);
}`;

function Core() {
  const n = world.tier === "high" ? 30000 : 12000;
  const data = useMemo(() => {
    const s = shapes(n);
    const r = new Float32Array(n * 4);
    for (let i = 0; i < r.length; i++) r[i] = rnd();
    return { s, r, pos: new Float32Array(n * 3) };
  }, [n]);
  const mat = useRef<ShaderMaterial>(null);
  const group = useRef<Group>(null);
  const st = useRef({ from: 0, to: 0, t: 1, last: 0, pulse: 0, assemble: 0 });
  const [shape, setShape] = useState(0);
  const wide = useThree((t) => t.size.width / t.size.height > 0.9);
  const label = useTextTexture(SHAPES[shape].toUpperCase(), { font: "mono", weight: 500, px: 48, color: "#9ffff3", letterSpacing: 10 });

  const next = () => {
    const S = st.current;
    let k = S.to;
    while (k === S.to) k = Math.floor(Math.random() * SHAPES.length);
    S.from = S.to;
    S.to = k;
    S.t = 0;
    S.pulse = 1;
    setShape(k);
  };

  useFrame((state, dt) => {
    const S = st.current;
    const now = state.clock.elapsedTime;
    if (S.last === 0) S.last = now;
    if (S.t >= 1 && now - S.last > 8) {
      next();
      S.last = now;
    }
    if (S.t < 1) {
      S.t = Math.min(1, S.t + dt / 2.2);
      if (S.t >= 1) S.last = now;
    }
    S.pulse *= Math.exp(-dt * 3);
    S.assemble += ((world.booted || !world.intro ? 1 : 0) - S.assemble) * (1 - Math.exp(-dt * 1.6));
    const u = mat.current?.uniforms;
    if (u) {
      u.uFrom.value = S.from;
      u.uTo.value = S.to;
      u.uT.value = S.t;
      u.uTime.value = now;
      u.uPulse.value = S.pulse;
      u.uAssemble.value = S.assemble;
    }
    if (group.current) {
      group.current.rotation.y += dt * 0.15;
      group.current.rotation.x = -0.2 + world.pointer.y * 0.15;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      <group ref={group} scale={4.2}>
        <points frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[data.pos, 3]} />
            {data.s.map((arr, i) => (
              <bufferAttribute key={i} attach={`attributes-a${i}`} args={[arr, 3]} />
            ))}
            <bufferAttribute attach="attributes-aRand" args={[data.r, 4]} />
          </bufferGeometry>
          <shaderMaterial
            ref={mat}
            vertexShader={CORE_VERT}
            fragmentShader={CORE_FRAG}
            uniforms={{
              uFrom: { value: 0 }, uTo: { value: 0 }, uT: { value: 1 }, uTime: { value: 0 }, uPulse: { value: 0 },
              uAssemble: { value: 0 }, uPx: { value: Math.min(window.devicePixelRatio, 2) * 2.2 },
            }}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </points>
      </group>
      {/* invisible hit sphere: click to morph */}
      <mesh
        visible={false}
        onClick={(e) => {
          if (!throughHtml(e)) return;
          e.stopPropagation();
          next();
        }}
        {...hoverProps("Click · morph")}
      >
        <sphereGeometry args={[4.6, 16, 16]} />
      </mesh>
      {/* the shape's name, hidden on phones where it would sit on the hero text */}
      <mesh position={[0, -5.6, 0]} visible={wide}>
        <planeGeometry args={[label.aspect * 0.42, 0.42]} />
        <meshBasicMaterial map={label.tex} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

// ───────────────────────── monoliths ─────────────────────────

const PILLARS = [
  { glyph: "π", word: "MATHS", n: "01", color: "#00ffdf", x: -6, z: -36 },
  { glyph: "</>", word: "TECH", n: "02", color: "#a78bfa", x: 6, z: -56 },
  { glyph: "◇", word: "DESIGN", n: "03", color: "#9ffff3", x: -6, z: -76 },
];

function Monolith({ glyph, word, n, color, x, z }: (typeof PILLARS)[number]) {
  const ref = useRef<Group>(null);
  const g = useTextTexture(glyph, { px: 220, color, glow: color, font: "display" });
  const w = useTextTexture(`${n} — ${word}`, { px: 64, color: "#ededf7", font: "mono", weight: 600, letterSpacing: 8 });
  useFrame((s) => {
    if (ref.current) ref.current.rotation.y = Math.sin(s.clock.elapsedTime * 0.3 + z) * 0.25 + (x > 0 ? -0.35 : 0.35);
  });
  return (
    <group ref={ref} position={[x, 0.5, z]}>
      <mesh>
        <boxGeometry args={[3.2, 9.5, 0.9]} />
        <meshStandardMaterial color="#0b0a16" metalness={0.7} roughness={0.32} emissive={color} emissiveIntensity={0.04} />
      </mesh>
      <MonolithEdges color={color} />
      <mesh position={[0, 1.2, 0.47]}>
        <planeGeometry args={[g.aspect * 2.2, 2.2]} />
        <meshBasicMaterial map={g.tex} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position={[0, -3.6, 0.47]}>
        <planeGeometry args={[w.aspect * 0.34, 0.34]} />
        <meshBasicMaterial map={w.tex} transparent depthWrite={false} />
      </mesh>
      <pointLight color={color} intensity={30} distance={16} position={[0, 0, 3]} />
    </group>
  );
}

function MonolithEdges({ color }: { color: string }) {
  const geo = useMemo(() => {
    // 12 box edges as line segments
    const [w, h, d] = [1.6, 4.75, 0.45];
    const v = [
      [-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d],
      [-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d],
    ];
    const e = [0, 1, 1, 2, 2, 3, 3, 0, 4, 5, 5, 6, 6, 7, 7, 4, 0, 4, 1, 5, 2, 6, 3, 7];
    return new Float32Array(e.flatMap((i) => v[i]));
  }, []);
  return (
    <lineSegments>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[geo, 3]} />
      </bufferGeometry>
      <lineBasicMaterial color={color} toneMapped={false} />
    </lineSegments>
  );
}

// ───────────────────────── photo helix ─────────────────────────

function Photo({ src, i, total }: { src: string; i: number; total: number }) {
  const tex = useLazyTexture(texUrl(src));
  const ref = useRef<Mesh>(null);
  const mat = useRef<MeshBasicMaterial>(null);
  const [over, setOver] = useState(false);
  const a = (i / total) * Math.PI * 4;
  const z = -94 - (i / total) * 42;
  const r = 7.5;
  useFrame((_, dt) => {
    const m = ref.current;
    if (!m) return;
    const k = 1 - Math.exp(-dt * 8);
    const s = over ? 1.18 : 1;
    m.scale.x += (s - m.scale.x) * k;
    m.scale.y += (s - m.scale.y) * k;
    // The spiral only appears as the camera reaches the gallery, so it never sits behind
    // the text sections further up the page.
    const show = Math.min(1, Math.max(0, (world.scroll - 0.7) / 0.06));
    if (mat.current) mat.current.opacity = (tex ? 0.92 : 0.5) * show;
    m.visible = show > 0.01;
  });
  const aspect = tex?.image ? (tex.image as HTMLImageElement).width / (tex.image as HTMLImageElement).height : 1.5;
  return (
    <mesh
      ref={ref}
      position={[Math.cos(a) * r, Math.sin(a) * r * 0.6, z]}
      rotation={[0, -Math.cos(a) * 0.9, 0]}
      onClick={(e) => {
        if (!throughHtml(e)) return;
        e.stopPropagation();
        window.dispatchEvent(new CustomEvent("mntc:photo", { detail: i }));
      }}
      {...hoverProps("Open photo", setOver)}
    >
      <planeGeometry args={[2.6 * aspect, 2.6]} />
      <meshBasicMaterial ref={mat} key={tex ? "tex" : "none"} map={tex} color={tex ? PHOTO_TINT : "#1a1830"} side={DoubleSide} toneMapped={false} transparent opacity={0} />
    </mesh>
  );
}

function Helix() {
  const g = useRef<Group>(null);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.z += dt * 0.04;
  });
  return (
    <group ref={g}>
      {GALLERY.map((src, i) => (
        <Photo key={src} src={src} i={i} total={GALLERY.length} />
      ))}
    </group>
  );
}

// ───────────────────────── ∞ gate ─────────────────────────

function Gate() {
  const ref = useRef<Group>(null);
  const pts = useMemo(() => {
    const a: number[] = [];
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * Math.PI * 2, d = 1 + Math.sin(t) ** 2;
      a.push((7 * Math.cos(t)) / d, (7 * Math.sin(t) * Math.cos(t)) / d, 0);
    }
    return new Float32Array(a);
  }, []);
  useFrame((s) => {
    if (ref.current) ref.current.rotation.z = Math.sin(s.clock.elapsedTime * 0.4) * 0.08;
  });
  return (
    <group ref={ref} position={[0, 0, -150]}>
      <line>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pts, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#00ffdf" toneMapped={false} />
      </line>
      <pointLight color="#7c3aed" intensity={60} distance={30} />
    </group>
  );
}

export default function Origin() {
  return (
    <>
      <Core />
      {PILLARS.map((p) => (
        <Monolith key={p.word} {...p} />
      ))}
      <Helix />
      <Gate />
    </>
  );
}
