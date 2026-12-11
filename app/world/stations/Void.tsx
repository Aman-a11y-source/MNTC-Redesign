"use client";

/**
 * VOID (404). At the crossing point of the ∞ sits a black hole: an event horizon, a glowing
 * photon ring, a swirling accretion disc and dust spiralling in.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, DoubleSide, type Group, type ShaderMaterial } from "three";
import { seeded } from "../kit";

const rnd = seeded(37);

const DISC_VERT = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const DISC_FRAG = /* glsl */ `
uniform float uTime; varying vec2 vUv;
void main() {
  vec2 p = vUv - 0.5;
  float r = length(p) * 2.0;
  float a = atan(p.y, p.x);
  float band = smoothstep(0.42, 0.5, r) * smoothstep(1.0, 0.62, r);
  float swirl = 0.55 + 0.45 * sin(a * 6.0 - r * 18.0 + uTime * 2.4) * sin(a * 3.0 + r * 9.0 - uTime * 1.3);
  vec3 hot = mix(vec3(1.0, 0.72, 0.42), vec3(0.62, 1.0, 0.95), smoothstep(0.5, 0.9, r));
  vec3 col = mix(hot, vec3(0.49, 0.23, 0.93), smoothstep(0.65, 1.0, r));
  gl_FragColor = vec4(col * swirl * 1.6, band * swirl);
}`;

const DUST_VERT = /* glsl */ `
attribute float aR; attribute float aA; attribute float aS;
uniform float uTime; uniform float uPx;
varying float vA;
void main() {
  float r = mod(aR - uTime * aS, 14.0) + 2.6;
  float a = aA + uTime * (3.0 / r);
  vec3 p = vec3(cos(a) * r, sin(aA * 7.0) * 0.25 * r * 0.1, sin(a) * r);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uPx * 22.0 / -mv.z;
  vA = smoothstep(2.6, 5.0, r) * smoothstep(16.0, 10.0, r);
}`;
const DUST_FRAG = /* glsl */ `
varying float vA;
void main() { float d = length(gl_PointCoord - 0.5); gl_FragColor = vec4(0.75, 0.95, 1.0, smoothstep(0.5, 0.0, d) * vA); }`;

export default function Void() {
  const disc = useRef<ShaderMaterial>(null);
  const dust = useRef<ShaderMaterial>(null);
  const tilt = useRef<Group>(null);
  const attrs = useMemo(() => {
    const n = 4000, r = new Float32Array(n), a = new Float32Array(n), s = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      r[i] = rnd() * 14;
      a[i] = rnd() * Math.PI * 2;
      s[i] = 0.4 + rnd() * 0.8;
    }
    return { r, a, s, pos: new Float32Array(n * 3) };
  }, []);

  useFrame((st) => {
    const t = st.clock.elapsedTime;
    if (disc.current) disc.current.uniforms.uTime.value = t;
    if (dust.current) dust.current.uniforms.uTime.value = t;
    if (tilt.current) tilt.current.rotation.z = Math.sin(t * 0.2) * 0.05;
  });

  return (
    <group position={[0, 0, -34]}>
      <group ref={tilt} rotation={[0.38, 0, 0]}>
        <mesh>
          <sphereGeometry args={[2.4, 48, 48]} />
          <meshBasicMaterial color="#000000" />
        </mesh>
        <mesh>
          <torusGeometry args={[2.55, 0.05, 12, 200]} />
          <meshBasicMaterial color="#ffd9b0" toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14, 14]} />
          <shaderMaterial ref={disc} vertexShader={DISC_VERT} fragmentShader={DISC_FRAG} uniforms={{ uTime: { value: 0 } }} transparent side={DoubleSide} depthWrite={false} blending={AdditiveBlending} />
        </mesh>
        {/* the far side of the disc, bent over the top by the hole's gravity */}
        <mesh rotation={[0, 0, 0]} position={[0, 0, -0.5]} scale={[1, 0.55, 1]}>
          <ringGeometry args={[2.7, 4.4, 128]} />
          <shaderMaterial vertexShader={DISC_VERT} fragmentShader={DISC_FRAG} uniforms={{ uTime: { value: 0 } }} transparent depthWrite={false} blending={AdditiveBlending} />
        </mesh>
        <points frustumCulled={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[attrs.pos, 3]} />
            <bufferAttribute attach="attributes-aR" args={[attrs.r, 1]} />
            <bufferAttribute attach="attributes-aA" args={[attrs.a, 1]} />
            <bufferAttribute attach="attributes-aS" args={[attrs.s, 1]} />
          </bufferGeometry>
          <shaderMaterial
            ref={dust}
            vertexShader={DUST_VERT}
            fragmentShader={DUST_FRAG}
            uniforms={{ uTime: { value: 0 }, uPx: { value: Math.min(window.devicePixelRatio, 2) * 2 } }}
            transparent
            depthWrite={false}
            blending={AdditiveBlending}
          />
        </points>
      </group>
    </group>
  );
}
