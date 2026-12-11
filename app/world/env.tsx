"use client";

/** Always-present space around the stations: starfield, nebula glows and the glowing ∞ track. */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { AdditiveBlending, CanvasTexture, Color, type ShaderMaterial, type SpriteMaterial } from "three";
import { pathPoint, PATH_A } from "./path";
import { seeded } from "./kit";

const rnd = seeded(11);

// ───────────────────────── stars ─────────────────────────

const STAR_VERT = /* glsl */ `
attribute float aSize; attribute float aSeed; attribute vec3 aColor;
uniform float uTime; uniform float uPx;
varying vec3 vColor; varying float vAlpha;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uPx;
  vColor = aColor;
  vAlpha = 0.55 + 0.45 * sin(uTime * (0.6 + aSeed * 1.8) + aSeed * 50.0);
}`;
const STAR_FRAG = /* glsl */ `
varying vec3 vColor; varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d);
  gl_FragColor = vec4(vColor, a * a * vAlpha);
}`;

export function Starfield({ count }: { count: number }) {
  const mat = useRef<ShaderMaterial>(null);
  const geo = useMemo(() => {
    const pos = new Float32Array(count * 3), size = new Float32Array(count), seed = new Float32Array(count), col = new Float32Array(count * 3);
    const palette = [new Color("#ffffff"), new Color("#9ffff3"), new Color("#c4b5fd"), new Color("#ffffff")];
    for (let i = 0; i < count; i++) {
      const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, r = 420 + rnd() * 520;
      const s = Math.sqrt(1 - u * u);
      pos.set([r * s * Math.cos(th), r * u * 0.7, r * s * Math.sin(th)], i * 3);
      size[i] = rnd() < 0.04 ? 3.2 : 0.8 + rnd() * 1.6;
      seed[i] = rnd();
      col.set(palette[i % palette.length].toArray(), i * 3);
    }
    return { pos, size, seed, col };
  }, [count]);

  useFrame((s) => {
    if (mat.current) mat.current.uniforms.uTime.value = s.clock.elapsedTime;
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[geo.pos, 3]} />
        <bufferAttribute attach="attributes-aSize" args={[geo.size, 1]} />
        <bufferAttribute attach="attributes-aSeed" args={[geo.seed, 1]} />
        <bufferAttribute attach="attributes-aColor" args={[geo.col, 3]} />
      </bufferGeometry>
      <shaderMaterial
        ref={mat}
        vertexShader={STAR_VERT}
        fragmentShader={STAR_FRAG}
        uniforms={{ uTime: { value: 0 }, uPx: { value: Math.min(window.devicePixelRatio, 2) } }}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}

// ───────────────────────── nebula glows ─────────────────────────

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.45)");
  grd.addColorStop(0.6, "rgba(255,255,255,0.08)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
}

const NEBULAE: { t: number; off: [number, number, number]; size: number; color: string; opacity: number }[] = [
  { t: 0.3, off: [150, -110, -260], size: 380, color: "#7c3aed", opacity: 0.32 },
  { t: 1.6, off: [-220, 90, 200], size: 300, color: "#00ffdf", opacity: 0.14 },
  { t: 2.6, off: [100, -170, 260], size: 420, color: "#4c1d95", opacity: 0.4 },
  { t: 3.6, off: [-160, 150, -220], size: 340, color: "#a78bfa", opacity: 0.18 },
  { t: 4.9, off: [210, -120, 190], size: 360, color: "#00ffdf", opacity: 0.12 },
  { t: 5.7, off: [0, 260, 0], size: 520, color: "#7c3aed", opacity: 0.2 },
];

export function Nebula() {
  const tex = useMemo(() => glowTexture(), []);
  const mats = useRef<(SpriteMaterial | null)[]>([]);
  useFrame((s) => {
    mats.current.forEach((m, i) => m && (m.rotation = s.clock.elapsedTime * 0.01 * (i % 2 ? 1 : -1)));
  });
  return (
    <>
      {NEBULAE.map((n, i) => {
        const p = pathPoint(n.t);
        return (
          <sprite key={i} position={[p.x + n.off[0], p.y + n.off[1], p.z + n.off[2]]} scale={[n.size, n.size * 0.7, 1]}>
            <spriteMaterial
              ref={(m) => void (mats.current[i] = m)}
              map={tex}
              color={n.color}
              opacity={n.opacity}
              transparent
              depthWrite={false}
              blending={AdditiveBlending}
              fog={false}
            />
          </sprite>
        );
      })}
    </>
  );
}

// ───────────────────────── the ∞ track ─────────────────────────

const FLOW_VERT = /* glsl */ `
attribute float aOffset; attribute float aSpeed; attribute vec2 aJitter;
uniform float uTime; uniform float uA; uniform float uPx;
varying float vMix; varying float vAlpha;
void main() {
  float t = aOffset + uTime * aSpeed;
  float s = sin(t), c = cos(t), d = 1.0 + s * s;
  vec3 p = vec3(uA * c / d, sin(2.0 * t) * 10.0, uA * s * c / d);
  p.xy += aJitter;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPx * 90.0 / -mv.z;
  vMix = fract(t / 6.2831853);
  vAlpha = smoothstep(600.0, 40.0, -mv.z);
}`;
const FLOW_FRAG = /* glsl */ `
varying float vMix; varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * vAlpha;
  vec3 col = mix(vec3(0.0, 1.0, 0.875), vec3(0.655, 0.545, 0.98), smoothstep(0.2, 0.8, abs(vMix * 2.0 - 1.0)));
  gl_FragColor = vec4(col, a);
}`;

export function Track({ flow }: { flow: number }) {
  const mat = useRef<ShaderMaterial>(null);
  const line = useMemo(() => {
    const pts: [number, number, number][] = [];
    const cols: [number, number, number][] = [];
    const a = new Color("#00ffdf"), b = new Color("#7c3aed");
    for (let i = 0; i <= 720; i++) {
      const t = (i / 720) * Math.PI * 2;
      const p = pathPoint(t);
      pts.push([p.x, p.y - 4, p.z]);
      cols.push(a.clone().lerp(b, (Math.sin(t) + 1) / 2).toArray() as [number, number, number]);
    }
    return { pts, cols };
  }, []);
  const attrs = useMemo(() => {
    const off = new Float32Array(flow), sp = new Float32Array(flow), jit = new Float32Array(flow * 2);
    for (let i = 0; i < flow; i++) {
      off[i] = rnd() * Math.PI * 2;
      sp[i] = 0.01 + rnd() * 0.025;
      jit[i * 2] = (rnd() - 0.5) * 6;
      jit[i * 2 + 1] = (rnd() - 0.5) * 3 - 4;
    }
    return { off, sp, jit };
  }, [flow]);

  useFrame((s) => {
    if (mat.current) mat.current.uniforms.uTime.value = s.clock.elapsedTime;
  });

  return (
    <group>
      <Line points={line.pts} vertexColors={line.cols} lineWidth={1.2} transparent opacity={0.35} depthWrite={false} />
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(flow * 3), 3]} />
          <bufferAttribute attach="attributes-aOffset" args={[attrs.off, 1]} />
          <bufferAttribute attach="attributes-aSpeed" args={[attrs.sp, 1]} />
          <bufferAttribute attach="attributes-aJitter" args={[attrs.jit, 2]} />
        </bufferGeometry>
        <shaderMaterial
          ref={mat}
          vertexShader={FLOW_VERT}
          fragmentShader={FLOW_FRAG}
          uniforms={{ uTime: { value: 0 }, uA: { value: PATH_A }, uPx: { value: Math.min(window.devicePixelRatio, 2) } }}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </group>
  );
}
