import { formatRole, isCore } from "./roles";

/** Domains used to group members on the team page and in the 3D constellation. */
export const DOMAINS = [
  { key: "core", label: "Core", color: "#ffffff" },
  { key: "tech", label: "Tech & R&D", color: "#00ffdf" },
  { key: "design", label: "Design & Media", color: "#a78bfa" },
  { key: "events", label: "Events & Workshops", color: "#9ffff3" },
  { key: "outreach", label: "PR, Content & Finance", color: "#ffb86b" },
  { key: "faculty", label: "Faculty", color: "#ededf7" },
] as const;

export type DomainKey = (typeof DOMAINS)[number]["key"];
export const domainOf = (key: DomainKey) => DOMAINS.find((d) => d.key === key)!;

export function memberDomain(position: string, faculty = false): DomainKey {
  if (faculty) return "faculty";
  if (isCore(position)) return "core";
  const r = formatRole(position).toLowerCase();
  if (/(web|tech|r&d|developer|coding)/.test(r)) return "tech";
  if (/(graphic|design|creative|video|multimedia|production)/.test(r)) return "design";
  if (/(event|workshop|logistic|ankshala|ath)/.test(r)) return "events";
  return "outreach"; // PR, content, sponsorship, finance, communication
}
