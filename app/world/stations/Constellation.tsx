"use client";

/**
 * CONSTELLATION (/team). The selected year's members are stars with their photos, clustered
 * by domain (Core in the middle, Tech, Design, Events, Outreach around it) and linked like a
 * graph: each member to their domain's lead, each lead to the core. Search from the page makes
 * matching stars flare and the rest dim. Clicking a star scrolls the page to that member's card.
 */

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, Vector3, type BufferGeometry, type Group, type Sprite } from "three";
import { teamGroups } from "@/app/team/teamData";
import { formatRole } from "@/app/team/roles";
import { DOMAINS, domainOf, memberDomain, type DomainKey } from "@/app/team/domains";
import { circleMask, hoverProps, ringTexture, throughHtml, useLazyTexture, PHOTO_TINT } from "../kit";
import { texUrl } from "../textures";
import { param, useWorld, world } from "../store";
import type { TeamMember } from "@/app/lib/types";

const CENTER = new Vector3(0, 0, -28);

interface Node {
  m: TeamMember;
  domain: DomainKey;
  pos: Vector3;
  lead: number; // index of the node this one links to (-1 = none)
  match: boolean;
}

export const memberKey = (m: TeamMember) => `${m.groupKey}-${m.id}`;

function layout(members: TeamMember[], faculty: boolean, q: string): Node[] {
  const s = q.trim().toLowerCase();
  const byDomain = new Map<DomainKey, TeamMember[]>();
  for (const m of members) {
    const d = memberDomain(m.position, faculty);
    byDomain.set(d, [...(byDomain.get(d) ?? []), m]);
  }
  const keys = DOMAINS.map((d) => d.key).filter((k) => byDomain.has(k));
  const outer = keys.filter((k) => k !== "core");
  const nodes: Node[] = [];
  const leadOf = new Map<DomainKey, number>();
  const phi = Math.PI * (3 - Math.sqrt(5));

  keys.forEach((k) => {
    const list = byDomain.get(k)!;
    const centre =
      k === "core" || outer.length === 0 || keys.length === 1
        ? new Vector3(0, 0, 0)
        : (() => {
            const i = outer.indexOf(k);
            const a = (i / outer.length) * Math.PI * 2 + 0.4;
            return new Vector3(Math.cos(a) * 9, Math.sin(a) * 5.2, Math.sin(a * 2) * 2);
          })();
    const rc = 0.9 + Math.sqrt(list.length) * 0.75;
    list.forEach((m, i) => {
      const y = list.length === 1 ? 0 : 1 - (i / (list.length - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const off = new Vector3(Math.cos(phi * i) * r, y, Math.sin(phi * i) * r).multiplyScalar(i === 0 ? 0 : rc);
      if (i === 0) leadOf.set(k, nodes.length);
      nodes.push({
        m,
        domain: k,
        pos: centre.clone().add(off).add(CENTER),
        lead: -1,
        match: !s || `${m.name} ${formatRole(m.position)}`.toLowerCase().includes(s),
      });
    });
  });
  const coreLead = leadOf.get("core") ?? -1;
  nodes.forEach((n, i) => {
    const l = leadOf.get(n.domain)!;
    n.lead = l !== i ? l : coreLead !== i ? coreLead : -1;
  });
  return nodes;
}

function Star({ node, index, positions, dim }: { node: Node; index: number; positions: Vector3[]; dim: boolean }) {
  const tex = useLazyTexture(texUrl(node.m.avatar));
  const photo = useRef<Sprite>(null);
  const halo = useRef<Sprite>(null);
  const g = useRef<Group>(null);
  const [over, setOver] = useState(false);
  const color = domainOf(node.domain).color;

  useFrame((s, dt) => {
    const grp = g.current;
    if (!grp) return;
    const k = 1 - Math.exp(-dt * 2.5);
    grp.position.lerp(node.pos, k);
    positions[index]?.copy(grp.position);
    const base = node.domain === "core" ? 1.35 : 1.05;
    const target = base * (over ? 1.35 : 1) * (dim ? 0.6 : node.match ? 1 : 1);
    const sc = grp.scale.x + (target - grp.scale.x) * (1 - Math.exp(-dt * 8));
    grp.scale.setScalar(sc);
    const flare = !dim && node.match && param("q", "") ? 1 + Math.sin(s.clock.elapsedTime * 5) * 0.12 : 1;
    if (halo.current) halo.current.scale.setScalar(1.45 * flare);
    const a = dim ? 0.18 : 1;
    if (photo.current) photo.current.material.opacity += (a - photo.current.material.opacity) * k;
    if (halo.current) halo.current.material.opacity += (a * 0.9 - halo.current.material.opacity) * k;
  });

  return (
    <group
      ref={g}
      position={CENTER}
      onClick={(e) => {
        if (!throughHtml(e)) return;
        e.stopPropagation();
        window.dispatchEvent(new CustomEvent("mntc:member", { detail: memberKey(node.m) }));
      }}
      {...hoverProps(`${node.m.name} · ${formatRole(node.m.position)}`, setOver)}
    >
      <sprite ref={photo}>
        <spriteMaterial key={tex ? "tex" : "none"} map={tex} alphaMap={circleMask()} color={tex ? PHOTO_TINT : "#221d3c"} transparent toneMapped={false} />
      </sprite>
      <sprite ref={halo} scale={1.45}>
        <spriteMaterial map={ringTexture()} color={color} transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
      </sprite>
    </group>
  );
}

function Links({ nodes, positions }: { nodes: Node[]; positions: Vector3[] }) {
  const geo = useRef<BufferGeometry>(null);
  const pairs = useMemo(() => nodes.map((n, i) => [i, n.lead] as const).filter(([, l]) => l >= 0), [nodes]);
  const arr = useMemo(() => new Float32Array(pairs.length * 6), [pairs]);
  useFrame(() => {
    const g = geo.current;
    if (!g) return;
    pairs.forEach(([a, b], i) => {
      const pa = positions[a], pb = positions[b];
      if (pa && pb) arr.set([pa.x, pa.y, pa.z, pb.x, pb.y, pb.z], i * 6);
    });
    const attr = g.getAttribute("position") as BufferAttribute | undefined;
    if (!attr || attr.array !== arr) g.setAttribute("position", new BufferAttribute(arr, 3));
    else attr.needsUpdate = true;
  });
  return (
    <lineSegments>
      <bufferGeometry ref={geo} />
      <lineBasicMaterial color="#9ffff3" transparent opacity={0.28} toneMapped={false} />
    </lineSegments>
  );
}

export default function Constellation() {
  useWorld((w) => w.params);
  const group = param("group", "fourthYear");
  const q = param("q", "");
  const all = param("all", false);
  const spin = useRef<Group>(null);

  const nodes = useMemo(() => {
    if (all && q.trim()) {
      const list = teamGroups.flatMap((g) => g.members);
      return layout(list, false, q).filter((n) => n.match);
    }
    const g = teamGroups.find((x) => x.key === group) ?? teamGroups[0];
    return layout(g.members, g.kind === "faculty", q);
  }, [group, q, all]);

  // Live star positions (each star writes its own every frame; the links read them).
  const positions = useMemo(() => nodes.map((n) => n.pos.clone()), [nodes]);
  const anyMatch = nodes.some((n) => n.match);

  useFrame((_, dt) => {
    const s = spin.current;
    if (!s) return;
    s.rotation.y += (world.pointer.x * 0.25 - s.rotation.y) * (1 - Math.exp(-dt * 2));
    s.rotation.x += (-world.pointer.y * 0.12 - s.rotation.x) * (1 - Math.exp(-dt * 2));
  });

  return (
    <group ref={spin} position={CENTER}>
      <group position={CENTER.clone().negate()}>
        {nodes.map((n, i) => (
          <Star key={memberKey(n.m)} node={n} index={i} positions={positions} dim={!!q.trim() && anyMatch && !n.match} />
        ))}
        <Links nodes={nodes} positions={positions} />
      </group>
      <pointLight color="#7c3aed" intensity={40} distance={30} />
    </group>
  );
}
