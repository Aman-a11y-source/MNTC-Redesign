"use client";

/**
 * EVENT CLOSE-UP (/events/[id]). The poster floats large in front of a slowly turning halo,
 * tilting towards the pointer. The previous and next events hang to the sides; click to fly there.
 */

import { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, type Group, type Mesh } from "three";
import { eventsList, getEvent } from "@/app/events/eventsData";
import { CATEGORY_META, getAdjacent, type EventItem } from "@/app/lib/events";
import { dotTexture, hoverProps, navigate, throughHtml, useLazyTexture, seeded, PHOTO_TINT } from "../kit";
import { texUrl } from "../textures";
import { param, useWorld, world } from "../store";

const rnd = seeded(41);

function PosterPlane({ e, height, opacity = 1 }: { e: EventItem; height: number; opacity?: number }) {
  const tex = useLazyTexture(texUrl(e.image));
  const img = tex?.image as HTMLImageElement | undefined;
  const aspect = img ? img.width / img.height : 0.75;
  return (
    <mesh>
      <planeGeometry args={[height * aspect, height]} />
      <meshBasicMaterial key={tex ? "tex" : "none"} map={tex} color={tex ? PHOTO_TINT : "#15132a"} transparent opacity={opacity} toneMapped={false} />
    </mesh>
  );
}

function Neighbour({ e, side }: { e: EventItem; side: -1 | 1 }) {
  const ref = useRef<Group>(null);
  const [over, setOver] = useState(false);
  useFrame((s, dt) => {
    const g = ref.current;
    if (!g) return;
    g.position.y = Math.sin(s.clock.elapsedTime * 0.6 + side) * 0.4;
    const sc = over ? 1.12 : 1;
    g.scale.setScalar(g.scale.x + (sc - g.scale.x) * (1 - Math.exp(-dt * 8)));
  });
  return (
    <group position={[side * 13, 0, -24]} rotation={[0, -side * 0.5, 0]}>
      <group
        ref={ref}
        onClick={(ev) => {
          if (!throughHtml(ev)) return;
          ev.stopPropagation();
          navigate(`/events/${e.id}`);
        }}
        {...hoverProps(`${side < 0 ? "← " : ""}${e.title}${side > 0 ? " →" : ""}`, setOver)}
      >
        <PosterPlane e={e} height={4.6} opacity={0.55} />
      </group>
    </group>
  );
}

function Halo({ color }: { color: string }) {
  const ref = useRef<Group>(null);
  const dots = useMemo(() => {
    const n = 600, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const t = rnd() * Math.PI * 2, r = 5.2 + rnd() * 1.6;
      a.set([Math.cos(t) * r, Math.sin(t) * r, (rnd() - 0.5) * 0.6], i * 3);
    }
    return a;
  }, []);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z += dt * 0.12;
  });
  return (
    <group ref={ref}>
      <mesh>
        <torusGeometry args={[5, 0.025, 8, 160]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dots, 3]} />
        </bufferGeometry>
        <pointsMaterial map={dotTexture()} size={0.16} color={color} transparent depthWrite={false} blending={AdditiveBlending} />
      </points>
    </group>
  );
}

export default function Closeup() {
  useWorld((w) => w.params);
  const id = param("id", "");
  const e = getEvent(id) ?? eventsList[0];
  const { prev, next } = getAdjacent(eventsList, e.id);
  const size = useThree((s) => s.size);
  const wide = size.width / size.height > 1.05;
  const poster = useRef<Group>(null);
  const tone = CATEGORY_META[e.category].tone;

  useFrame((s, dt) => {
    const g = poster.current;
    if (!g) return;
    const k = 1 - Math.exp(-dt * 3);
    g.rotation.y += (world.pointer.x * 0.25 - g.rotation.y) * k;
    g.rotation.x += (-world.pointer.y * 0.12 - g.rotation.x) * k;
    g.position.y = (wide ? 0 : 2.3) + Math.sin(s.clock.elapsedTime * 0.8) * 0.15;
  });

  return (
    <group position={[0, 0, -14]}>
      <group ref={poster} position={[wide ? -3.8 : 0, 0, 0]}>
        <group position={[0, 0, -0.8]}>
          <Halo color={tone} />
        </group>
        <HeroPoster key={e.id} e={e} wide={wide} />
      </group>
      {prev && <Neighbour e={prev} side={-1} />}
      {next && <Neighbour e={next} side={1} />}
      <pointLight color={tone} intensity={40} distance={30} position={[0, 0, 4]} />
    </group>
  );
}

/** The main poster, with a short "materialise" scale-in whenever the event changes. */
function HeroPoster({ e, wide }: { e: EventItem; wide: boolean }) {
  const ref = useRef<Mesh>(null);
  useFrame((_, dt) => {
    const m = ref.current;
    if (m && m.scale.x < 1) m.scale.setScalar(Math.min(1, m.scale.x + dt * 1.4));
  });
  return (
    <mesh ref={ref} scale={0.6}>
      <PosterGeometry e={e} height={wide ? 7.4 : 5.2} />
    </mesh>
  );
}

function PosterGeometry({ e, height }: { e: EventItem; height: number }) {
  const tex = useLazyTexture(texUrl(e.image));
  const img = tex?.image as HTMLImageElement | undefined;
  const aspect = img ? img.width / img.height : 0.75;
  return (
    <>
      <planeGeometry args={[height * aspect, height]} />
      <meshBasicMaterial key={tex ? "tex" : "none"} map={tex} color={tex ? PHOTO_TINT : "#15132a"} toneMapped={false} />
    </>
  );
}
