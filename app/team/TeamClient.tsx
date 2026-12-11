"use client";

import React, { Suspense, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import ScrollReveal from "@/app/components/ScrollReveal";
import type { TeamGroup, TeamMember } from "@/app/lib/types";
import { formatRole, isCore } from "./roles";

type Tab = { label: string; value: string };

/** Tabs from the groups (in teamData order): faculty/current years, then one "Alumni" tab holding the batches. */
function buildTabs(groups: TeamGroup[]) {
  const primary: Tab[] = groups.filter((g) => g.kind !== "alumni").map((g) => ({ label: g.label, value: g.key }));
  const alumni: Tab[] = groups
    .filter((g) => g.kind === "alumni")
    .map((g) => ({ label: g.label.replace(/^Alumni\s+/i, "Batch Of "), value: g.key }));
  if (alumni.length) primary.push({ label: "Alumni", value: "alumni" });
  const defaultGroup = groups.find((g) => g.kind === "current")?.key ?? groups[0]?.key ?? "";
  const label = Object.fromEntries(groups.map((g) => [g.key, g.label]));
  return { primary, alumni, defaultGroup, label, alumniKeys: new Set(alumni.map((t) => t.value)) };
}

const ICONS = {
  linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.193 22 16.44 22 12.017 22 6.484 17.522 2 12 2z" />
    </svg>
  ),
};

const SOCIALS = [
  { key: "linkedin", label: "LinkedIn", hover: "hover:bg-[#0077b5]" },
  { key: "instagram", label: "Instagram", hover: "hover:bg-[#e1306c]" },
  { key: "facebook", label: "Facebook", hover: "hover:bg-[#1877f2]" },
  { key: "github", label: "GitHub", hover: "hover:bg-[#333]" },
] as const;

function SocialLinks({ m, variant }: { m: TeamMember; variant: "overlay" | "inline" }) {
  const size = variant === "overlay" ? "w-9 h-9 bg-white/10 hover:scale-110" : "w-8 h-8 bg-white/5 border border-white/10";
  return (
    <>
      {SOCIALS.map(({ key, label, hover }) => {
        const href = m[key];
        if (!href) return null;
        return (
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${m.name} on ${label}`}
            className={`${size} ${hover} rounded-full text-white flex items-center justify-center transition-all duration-200 cursor-target [&>svg]:w-3.5 [&>svg]:h-3.5`}
          >
            {ICONS[key]}
          </a>
        );
      })}
    </>
  );
}

function Avatar({ m }: { m: TeamMember }) {
  const [failed, setFailed] = useState(false);
  const initials = m.name
    .replace(/^Dr\.\s*/, "")
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  if (failed) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#7C3AED]/40 to-[#00FFDF]/20 text-2xl sm:text-4xl font-black text-white">
        {initials}
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={m.avatar}
      alt={m.name}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      // catches images that failed before hydration (onError never fires for those)
      ref={(el) => {
        if (el && el.complete && el.naturalWidth === 0) setFailed(true);
      }}
      className="w-full h-full object-cover transition-all duration-500 md:group-hover:scale-105 md:group-hover:blur-[6px]"
    />
  );
}

const tabClass = (active: boolean, sub = false) =>
  `px-5 py-2.5 rounded-full text-sm md:text-base font-bold tracking-wider uppercase transition-all duration-300 border cursor-target ${
    active
      ? sub
        ? "bg-[#00FFDF]/10 border-[#00FFDF] text-[#00FFDF] shadow-[0_0_10px_rgba(0,255,223,0.2)]"
        : "bg-[#7C3AED] border-[#7C3AED] text-white shadow-[0_0_15px_rgba(124,58,237,0.4)]"
      : "bg-[#0e0d19]/80 border-white/5 text-gray-400 hover:text-white hover:border-white/20"
  }`;

type Row = { m: TeamMember; group: string };

function MemberCard({ m, groupLabel, showGroup }: { m: TeamMember; groupLabel: string; showGroup: boolean }) {
  const core = isCore(m.position);
  return (
    <div
      className={`group relative bg-[#0e0d19]/50 border backdrop-blur-md rounded-2xl sm:rounded-3xl p-3 sm:p-6 flex flex-col items-center text-center transition-all duration-300 hover:border-[#00FFDF]/20 hover:shadow-[0_10px_30px_rgba(0,255,223,0.04)] hover:-translate-y-1 animate-card-in ${
        core ? "border-[#7C3AED]/30" : "border-white/5"
      }`}
    >
      <div
        className={`relative w-20 h-20 sm:w-36 sm:h-36 md:w-40 md:h-40 rounded-full overflow-hidden mb-3 sm:mb-5 border-2 transition-all duration-300 ${
          core
            ? "border-[#7C3AED] shadow-[0_0_22px_rgba(124,58,237,0.45)] group-hover:border-[#00FFDF]/60"
            : "border-white/10 group-hover:border-[#00FFDF]/30"
        }`}
      >
        <Avatar m={m} />
        <div className="absolute inset-0 bg-black/35 opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100 transition-opacity duration-300 hidden md:flex items-center justify-center gap-3">
          <SocialLinks m={m} variant="overlay" />
        </div>
      </div>

      <h3 className="text-base sm:text-xl md:text-2xl font-bold font-space-grotesk tracking-tight leading-tight text-white mb-1 group-hover:text-[#00FFDF] transition-colors duration-300 break-words">
        {m.name}
      </h3>
      <p className={`text-sm sm:text-base md:text-lg tracking-wide ${core ? "text-[#a78bfa] font-semibold" : "text-gray-400"}`}>{formatRole(m.position)}</p>
      {showGroup && <p className="text-xs sm:text-sm uppercase tracking-widest text-gray-500 mt-1">{groupLabel}</p>}

      <div className="flex md:hidden mt-3 items-center justify-center gap-2">
        <SocialLinks m={m} variant="inline" />
      </div>
    </div>
  );
}

function TeamBrowser({ groups }: { groups: TeamGroup[] }) {
  const { primary: PRIMARY_TABS, alumni: ALUMNI_TABS, defaultGroup: DEFAULT_GROUP, label: GROUP_LABEL, alumniKeys } = useMemo(() => buildTabs(groups), [groups]);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const [allYears, setAllYears] = useState(false);

  const param = params.get("group") ?? "";
  const selectedKey = Object.hasOwn(GROUP_LABEL, param) ? param : DEFAULT_GROUP;
  const activeTab = alumniKeys.has(selectedKey) ? "alumni" : selectedKey;

  // push (not replace) so Back/Forward moves between tabs
  const selectGroup = (key: string) => {
    const next = new URLSearchParams(params.toString());
    if (key === DEFAULT_GROUP) next.delete("group");
    else next.set("group", key);
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const q = query.trim().toLowerCase();
  const searchingAll = Boolean(q) && allYears;

  const rows: Row[] = useMemo(() => {
    const shown = searchingAll ? groups : groups.filter((g) => g.key === selectedKey);
    return shown.flatMap((g) =>
      g.members
        .filter((m) => !q || m.name.toLowerCase().includes(q) || formatRole(m.position).toLowerCase().includes(q))
        .map((m) => ({ m, group: g.key }))
    );
  }, [groups, searchingAll, selectedKey, q]);

  return (
    <div className="container-site">
      <div role="tablist" aria-label="Team groups" className="flex flex-wrap justify-center gap-3 mb-6">
        {PRIMARY_TABS.map((tab) => (
          <button
            key={tab.value}
            role="tab"
            aria-selected={activeTab === tab.value}
            onClick={() => selectGroup(tab.value === "alumni" ? ALUMNI_TABS[0]?.value ?? DEFAULT_GROUP : tab.value)}
            className={tabClass(activeTab === tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "alumni" && (
        <div role="tablist" aria-label="Alumni batches" className="flex flex-wrap justify-center gap-2 mb-6 animate-fadeIn">
          {ALUMNI_TABS.map((tab) => (
            <button
              key={tab.value}
              role="tab"
              aria-selected={selectedKey === tab.value}
              onClick={() => selectGroup(tab.value)}
              className={tabClass(selectedKey === tab.value, true)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5 mt-8">
        <label className="relative w-full max-w-md">
          <span className="sr-only">Search members by name or role</span>
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or role…"
            className="w-full rounded-full bg-[#0e0d19]/80 border border-white/10 focus:border-[#00FFDF]/60 outline-none pl-12 pr-5 py-3 text-base sm:text-lg text-white placeholder:text-gray-500 transition-colors"
          />
        </label>
        <label className="inline-flex items-center gap-2 text-sm sm:text-base text-gray-300 cursor-pointer select-none cursor-target">
          <input type="checkbox" checked={allYears} onChange={(e) => setAllYears(e.target.checked)} className="w-4 h-4 accent-[#00FFDF]" />
          Search all years
        </label>
      </div>
      {q && (
        <p className="text-center text-sm text-gray-400 mt-3" aria-live="polite">
          {rows.length} {rows.length === 1 ? "member" : "members"} found{searchingAll ? " across all years" : ` in ${GROUP_LABEL[selectedKey]}`}
        </p>
      )}

      <div className="mt-10 md:mt-12 min-h-[500px]">
        {rows.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 md:gap-8">
            {rows.map(({ m, group }, idx) => (
              <MemberCard key={`${group}-${m.id}-${idx}`} m={m} groupLabel={GROUP_LABEL[group]} showGroup={searchingAll} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg sm:text-2xl font-medium">{q ? "No one matches that search." : "No members found in this group."}</p>
            {q && !allYears && (
              <button type="button" onClick={() => setAllYears(true)} className="mt-6 btn-neon tone-cyan cursor-target">
                Search all years
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function TeamPage({ groups }: { groups: TeamGroup[] }) {
  return (
    <div className="page-shell">
      <div className="ambient-blob ambient-blob--purple ambient-blob--pulse top-1/4 left-1/4 w-96 h-96" />
      <div className="ambient-blob ambient-blob--cyan bottom-1/4 right-1/4 w-[400px] h-[400px]" />

      <header className="page-header">
        <ScrollReveal as="h1" baseRotation={2} blurStrength={6} textClassName="page-title">
          Meet The Family
        </ScrollReveal>
        <div className="title-bar" />
      </header>

      <Suspense fallback={<div className="min-h-[600px]" />}>
        <TeamBrowser groups={groups} />
      </Suspense>
    </div>
  );
}
