"use client";

/**
 * LIBRARY (/anveshan). Anveshan as a real 3D magazine. The page (HTML controls, keys, contents)
 * sets the spread through station params; here a curling sheet turns between spreads.
 * Clicking the left / right half of the book asks the page to go back / forward.
 *
 * Spread s shows pages 2s (left) and 2s + 1 (right); spread 0 is the closed cover.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { DoubleSide, type Group, type ShaderMaterial, type Texture } from "three";
import { MAX_SPREAD, PAGE_COUNT as TOTAL, PAGE_H, PAGE_W, pageUrl } from "@/app/anveshan/book";
import { hoverProps, loadTexture, throughHtml, useLazyTexture, PHOTO_TINT } from "../kit";
import { param, useWorld, world } from "../store";

const H = 5.4;
const W = (H * PAGE_W) / PAGE_H;

const SHEET_VERT = /* glsl */ `
uniform float uAngle; uniform float uBend; uniform float uW;
varying vec2 vUv;
void main() {
  vUv = uv;
  float x = position.x;            // 0 (spine) .. uW (edge)
  float t = x / uW;
  float a = uAngle - uBend * t * t; // the free edge lags behind: a curl
  vec3 p = vec3(cos(a) * x, position.y, sin(a) * x + 0.02);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const SHEET_FRAG = /* glsl */ `
uniform sampler2D uFront; uniform sampler2D uBack; uniform float uHasFront; uniform float uHasBack; uniform float uAngle;
varying vec2 vUv;
void main() {
  vec4 c;
  if (gl_FrontFacing) c = uHasFront > 0.5 ? texture2D(uFront, vUv) : vec4(0.08, 0.07, 0.14, 1.0);
  else c = uHasBack > 0.5 ? texture2D(uBack, vec2(1.0 - vUv.x, vUv.y)) : vec4(0.08, 0.07, 0.14, 1.0);
  // soft shade across the curl
  float shade = 0.75 + 0.25 * abs(cos(uAngle));
  gl_FragColor = vec4(c.rgb * shade * 0.58, 1.0); // matches PHOTO_TINT
}`;

function FlatPage({ n, side }: { n: number; side: -1 | 1 }) {
  const tex = useLazyTexture(pageUrl(n));
  return (
    <mesh position={[(side * W) / 2, 0, 0]}>
      <planeGeometry args={[W, H]} />
      <meshBasicMaterial key={tex ? "tex" : "none"} map={tex} color={tex ? PHOTO_TINT : "#110f20"} toneMapped={false} />
    </mesh>
  );
}

interface Turn {
  from: number;
  to: number;
  t: number;
  front: number;
  back: number;
}

function Sheet({ turn, onDone }: { turn: Turn; onDone: () => void }) {
  const mat = useRef<ShaderMaterial>(null);
  const front = useLazyTexture(pageUrl(turn.front));
  const back = useLazyTexture(pageUrl(turn.back));
  const forward = turn.to > turn.from;
  const st = useRef(0);
  const uniforms = useMemo(
    () => ({
      uAngle: { value: 0 },
      uBend: { value: 0 },
      uW: { value: W },
      uFront: { value: null as Texture | null },
      uBack: { value: null as Texture | null },
      uHasFront: { value: 0 },
      uHasBack: { value: 0 },
    }),
    []
  );
  useFrame((_, dt) => {
    st.current = Math.min(1, st.current + dt / 0.75);
    const e = st.current < 0.5 ? 2 * st.current * st.current : 1 - (-2 * st.current + 2) ** 2 / 2;
    const u = mat.current?.uniforms;
    if (u) {
      u.uAngle.value = forward ? e * Math.PI : Math.PI - e * Math.PI;
      u.uBend.value = Math.sin(e * Math.PI) * 0.7 * (forward ? 1 : -1);
      u.uFront.value = front;
      u.uBack.value = back;
      u.uHasFront.value = front ? 1 : 0;
      u.uHasBack.value = back ? 1 : 0;
    }
    if (st.current >= 1) onDone();
  });
  return (
    <mesh>
      <planeGeometry args={[W, H, 48, 1]} onUpdate={(g) => g.translate(W / 2, 0, 0)} />
      <shaderMaterial ref={mat} vertexShader={SHEET_VERT} fragmentShader={SHEET_FRAG} uniforms={uniforms} side={DoubleSide} />
    </mesh>
  );
}

export default function Library() {
  useWorld((w) => w.params);
  const target = Math.max(0, Math.min(MAX_SPREAD, param("spread", 0)));
  const [shown, setShown] = useState(target);
  const [turn, setTurn] = useState<Turn | null>(null);
  const book = useRef<Group>(null);

  // Start a turn whenever the requested spread differs from the one shown.
  if (!turn && target !== shown) {
    const fwd = target > shown;
    setTurn({
      from: shown,
      to: target,
      t: 0,
      // forward: the old right page lifts and shows the new left page on its back
      front: fwd ? 2 * shown + 1 : 2 * target + 1,
      back: fwd ? 2 * target : 2 * shown,
    });
  }

  // Preload a few pages around the target.
  useEffect(() => {
    for (let n = 2 * target - 4; n <= 2 * target + 5; n++) {
      const u = pageUrl(n);
      if (u) loadTexture(u).catch(() => {});
    }
  }, [target]);

  useFrame((s, dt) => {
    const g = book.current;
    if (!g) return;
    const k = 1 - Math.exp(-dt * 3);
    g.position.y = Math.sin(s.clock.elapsedTime * 0.7) * 0.12;
    g.rotation.y += (world.pointer.x * 0.18 - g.rotation.y) * k;
    g.rotation.x += (-0.12 - world.pointer.y * 0.1 - g.rotation.x) * k;
  });

  // While turning, the static pages show what is revealed underneath.
  const fwd = turn ? turn.to > turn.from : false;
  const left = turn ? (fwd ? 2 * turn.from : 2 * turn.to) : 2 * shown;
  const right = turn ? (fwd ? 2 * turn.to + 1 : 2 * turn.from + 1) : 2 * shown + 1;
  const offset = shown === 0 && !turn ? W / 2 : 0; // a closed book sits centred

  const ask = (dir: -1 | 1) => window.dispatchEvent(new CustomEvent("mntc:book", { detail: dir }));

  return (
    <group position={[0, 0, -14]}>
      <group ref={book}>
        <group position={[-offset, 0, 0]}>
          {left >= 1 && <FlatPage n={left} side={-1} />}
          {right <= TOTAL && <FlatPage n={right} side={1} />}
          {turn && <Sheet key={`${turn.from}-${turn.to}`} turn={turn} onDone={() => (setShown(turn.to), setTurn(null))} />}
          {/* page-stack edges */}
          {left >= 1 && (
            <mesh position={[-W / 2, 0, -0.09]}>
              <boxGeometry args={[W + 0.04, H + 0.04, 0.16 * (left / TOTAL) + 0.02]} />
              <meshStandardMaterial color="#d8d4e8" emissive="#2a2440" />
            </mesh>
          )}
          <mesh position={[W / 2, 0, -0.09]}>
            <boxGeometry args={[W + 0.04, H + 0.04, 0.16 * (1 - right / TOTAL) + 0.02]} />
            <meshStandardMaterial color="#d8d4e8" emissive="#2a2440" />
          </mesh>
          {/* click zones */}
          <mesh
            position={[-W / 2, 0, 0.05]}
            scale={left >= 1 ? 1 : 0}
            visible={false}
            onClick={(e) => throughHtml(e) && (e.stopPropagation(), ask(-1))}
            {...hoverProps("← Previous page")}
          >
            <planeGeometry args={[W, H]} />
          </mesh>
          <mesh
            position={[W / 2, 0, 0.05]}
            visible={false}
            onClick={(e) => throughHtml(e) && (e.stopPropagation(), ask(1))}
            {...hoverProps("Next page →")}
          >
            <planeGeometry args={[W, H]} />
          </mesh>
        </group>
        <pointLight color="#a78bfa" intensity={25} distance={18} position={[0, 3, 4]} />
        <pointLight color="#00ffdf" intensity={15} distance={18} position={[-5, -3, 3]} />
      </group>
    </group>
  );
}
