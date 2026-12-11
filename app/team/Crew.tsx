"use client";

import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Station from "@/app/world/Station";
import type { TeamGroup, TeamMember } from "@/app/lib/types";
import { coreRank, formatRole } from "./roles";
import { DOMAINS, memberDomain, type DomainKey } from "./domains";

const keyOf = (m: TeamMember) => `${m.groupKey}-${m.id}`;

const SOCIAL: { k: keyof TeamMember; label: string; d: string }[] = [
  { k: "linkedin", label: "LinkedIn", d: "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.8v1.55h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.07c0-1.21-.02-2.77-1.69-2.77-1.69 0-1.95 1.32-1.95 2.68V21h-4V9.75Z" },
  { k: "instagram", label: "Instagram", d: "M12 7.4a4.6 4.6 0 1 0 0 9.2 4.6 4.6 0 0 0 0-9.2Zm0 7.6a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm4.8-8.9a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM12 3c-2.4 0-2.7 0-3.7.1-3.3.2-5 1.8-5.2 5.2C3 9.3 3 9.6 3 12s0 2.7.1 3.7c.2 3.3 1.8 5 5.2 5.2 1 .1 1.3.1 3.7.1s2.7 0 3.7-.1c3.3-.2 5-1.8 5.2-5.2.1-1 .1-1.3.1-3.7s0-2.7-.1-3.7c-.2-3.3-1.8-5-5.2-5.2C14.7 3 14.4 3 12 3Z" },
  { k: "github", label: "GitHub", d: "M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" },
  { k: "facebook", label: "Facebook", d: "M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.25-1.46 1.5-1.46h1.6V4.46c-.28-.04-1.22-.12-2.3-.12-2.29 0-3.86 1.4-3.86 3.96v2.2H8v3h2.44V21h3.06Z" },
];

function Card({ m, faculty, flash }: { m: TeamMember; faculty: boolean; flash: boolean }) {
  const domain = DOMAINS.find((d) => d.key === memberDomain(m.position, faculty))!;
  return (
    <li id={`m-${keyOf(m)}`} className={`panel p-4 flex gap-4 items-center scroll-mt-40 transition-shadow duration-700 ${flash ? "shadow-[0_0_0_2px_var(--cyan),0_0_40px_rgba(0,255,223,0.35)]" : ""}`}>
      <div className="relative w-16 h-16 shrink-0 rounded-full overflow-hidden" style={{ boxShadow: `0 0 0 1px ${domain.color}, 0 0 18px ${domain.color}55` }}>
        <Image src={m.avatar} alt="" fill sizes="64px" className="object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-bold leading-tight truncate">{m.name}</p>
        <p className="mono text-[0.7rem] tracking-[0.12em] uppercase mt-1 truncate" style={{ color: domain.color }}>
          {formatRole(m.position)}
        </p>
        <div className="flex gap-2 mt-2">
          {SOCIAL.filter((s) => m[s.k]).map((s) => (
            <a key={s.k} href={m[s.k] as string} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on ${s.label}`} className="text-[var(--faint)] hover:text-[var(--cyan)] transition-colors">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={s.d} />
              </svg>
            </a>
          ))}
        </div>
      </div>
    </li>
  );
}

export default function Crew({ groups }: { groups: TeamGroup[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const tabs = groups.filter((g) => g.kind !== "alumni");
  const alumni = groups.filter((g) => g.kind === "alumni");
  const fallback = tabs.find((g) => g.kind === "current")?.key ?? groups[0].key;
  const group = groups.some((g) => g.key === search.get("group")) ? search.get("group")! : fallback;
  const current = groups.find((g) => g.key === group)!;
  const [q, setQ] = useState("");
  const [all, setAll] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  const pick = (key: string) => {
    const p = new URLSearchParams(search.toString());
    if (key === fallback) p.delete("group");
    else p.set("group", key);
    const s = p.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  };

  // Clicking a star in the 3D constellation brings its card into view.
  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      document.getElementById(`m-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      setFlash(id);
      window.setTimeout(() => setFlash((f) => (f === id ? null : f)), 2200);
    };
    window.addEventListener("mntc:member", on);
    return () => window.removeEventListener("mntc:member", on);
  }, []);

  const s = q.trim().toLowerCase();
  const searching = s.length > 0;
  const pool = useMemo(() => (searching && all ? groups : [current]), [searching, all, groups, current]);
  const sections = useMemo(() => {
    const match = (m: TeamMember) => !s || `${m.name} ${formatRole(m.position)}`.toLowerCase().includes(s);
    const out: { key: string; title: string; faculty: boolean; members: TeamMember[] }[] = [];
    for (const g of pool) {
      const faculty = g.kind === "faculty";
      const byDomain = new Map<DomainKey, TeamMember[]>();
      for (const m of g.members.filter(match)) {
        const d = memberDomain(m.position, faculty);
        byDomain.set(d, [...(byDomain.get(d) ?? []), m]);
      }
      for (const d of DOMAINS) {
        const list = byDomain.get(d.key);
        if (!list) continue;
        list.sort((a, b) => coreRank(a.position) - coreRank(b.position));
        out.push({ key: `${g.key}-${d.key}`, title: pool.length > 1 ? `${g.label} · ${d.label}` : d.label, faculty, members: list });
      }
    }
    return out;
  }, [pool, s]);
  const found = sections.reduce((n, x) => n + x.members.length, 0);

  return (
    <>
      <Station id="constellation" params={{ group, q: s, all: searching && all }} />

      <section className="wrap pt-[calc(var(--hud-h)+3.5rem)] enter">
        <p className="kicker">Station 04 · Constellation</p>
        <h1 className="display-xl mt-6">
          The <span className="holo">Crew</span>
        </h1>
        <p className="lede mt-8 max-w-2xl">
          Be it the smallest achievements or the grandest events, meet the dynamic gang behind it all. Every star is a member; lines join each domain to its lead.
        </p>
      </section>

      <div className="sticky top-[var(--hud-h)] z-10 mt-10">
        <div className="wrap">
          <div className="panel p-4 md:p-5 flex flex-col lg:flex-row lg:items-center gap-4" data-ui>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Team year">
              {tabs.map((g) => (
                <button key={g.key} type="button" role="tab" className="chip" aria-selected={g.key === group} onClick={() => pick(g.key)}>
                  {g.label}
                </button>
              ))}
              {alumni.length > 0 && (
                <label className="chip has-[select:focus-visible]:outline-2" aria-selected={current.kind === "alumni"}>
                  <span className="sr-only">Alumni batch</span>
                  <select
                    className="bg-transparent outline-none appearance-none pr-1"
                    value={current.kind === "alumni" ? group : ""}
                    onChange={(e) => e.target.value && pick(e.target.value)}
                  >
                    <option value="" disabled className="bg-[var(--ink)]">
                      Alumni ▾
                    </option>
                    {alumni.map((g) => (
                      <option key={g.key} value={g.key} className="bg-[var(--ink)]">
                        {g.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 lg:ml-auto">
              <label className="field lg:w-64 flex-1 min-w-[12rem]">
                <span className="sr-only">Search members</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="text-[var(--faint)]">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" />
                </svg>
                <input type="search" value={q} placeholder="Search name or role…" onChange={(e) => setQ(e.target.value)} />
              </label>
              <button type="button" className="chip whitespace-nowrap" aria-pressed={all} onClick={() => setAll((a) => !a)}>
                All years
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="stage only-3d" aria-hidden="true">
        <p className="wrap mono absolute bottom-10 inset-x-0 text-xs tracking-[0.25em] uppercase text-[var(--faint)]">
          Hover a star to see who it is · click to find them below ↓
        </p>
      </div>

      <section className="wrap pt-16 pb-10" aria-live="polite">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="display-m">{searching && all ? "All years" : current.label}</h2>
          <p className="mono text-xs tracking-[0.2em] uppercase text-[var(--muted)]">
            {found} {found === 1 ? "member" : "members"}
          </p>
        </div>
        {found === 0 && (
          <div className="panel p-10 mt-8 text-center">
            <p className="display-s">No star by that name.</p>
            <p className="muted mt-3">{all ? "Try a different spelling." : "Try searching all years."}</p>
            {!all && (
              <button type="button" className="btn mt-6" onClick={() => setAll(true)}>
                Search all years
              </button>
            )}
          </div>
        )}
        {sections.map((sec) => (
          <div key={sec.key} className="mt-12">
            <h3 className="kicker">{sec.title}</h3>
            <ul className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {sec.members.map((m) => (
                <Card key={keyOf(m)} m={m} faculty={sec.faculty} flash={flash === keyOf(m)} />
              ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
