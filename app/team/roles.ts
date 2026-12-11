/** Consistent display for the free-text `position` field in the team data. */
const SPECIAL: Record<string, string> = { rnd: "R&D", pr: "PR", ath: "ATH", and: "&", of: "of", ui: "UI", ux: "UX" };
const FIXES: Record<string, string> = { convenor: "Convener", "graphic designers": "Graphic Designer" };

export function formatRole(raw: string): string {
  const lower = raw.trim().replace(/\s+/g, " ").toLowerCase();
  if (FIXES[lower]) return FIXES[lower];
  return lower
    .split(" ")
    .map((word, i) =>
      word
        .split("-")
        .map((part) => (SPECIAL[part] && !(i === 0 && part === "of") ? SPECIAL[part] : part.charAt(0).toUpperCase() + part.slice(1)))
        .join("-")
    )
    .join(" ")
    .replace(/R&D & /g, "R&D and "); // "R&D & Tech" reads badly
}

/** Office bearers: highlighted on the team page (order always follows the team data). */
const CORE = [
  "President",
  "Vice President",
  "General Secretary",
  "Associate General Secretary",
  "Convener",
  "Co-Convener",
  "Treasurer",
  "Co-Treasurer",
];

export const coreRank = (role: string) => {
  const i = CORE.indexOf(formatRole(role));
  return i === -1 ? Infinity : i;
};

export const isCore = (role: string) => coreRank(role) !== Infinity;
