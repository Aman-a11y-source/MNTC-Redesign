import Link from "next/link";
import { LOGO_PATH, LOGO_VIEWBOX } from "./logoPath";

const PHONES = [
  { number: "+91-9555459764", name: "Vishesh" },
  { number: "+91-7365006122", name: "Jeet" },
];
const EMAIL = "mntcnitd@gmail.com";
const SOCIALS = [
  { label: "Instagram", handle: "@mntc.nitd", href: "https://www.instagram.com/mntc.nitd/" },
  { label: "LinkedIn", handle: "mathsntechclub", href: "https://www.linkedin.com/company/maths-n-tech-club-nit-durgapur/" },
  { label: "Facebook", handle: "mathsntechclub", href: "https://www.facebook.com/mathsntechclub/" },
];
const LINKS = [
  { label: "Origin", href: "/" },
  { label: "Event Galaxy", href: "/events" },
  { label: "Library · Anveshan", href: "/anveshan" },
  { label: "Archive · About", href: "/about" },
  { label: "Constellation · Team", href: "/team" },
];

/** Footer: the horizon at the end of every station. */
export default function Horizon() {
  return (
    <footer className="horizon" data-ui>
      <div className="horizon-planet" aria-hidden="true" />
      <div className="wrap horizon-grid">
        <div className="horizon-brand">
          <svg viewBox={LOGO_VIEWBOX} className="horizon-logo" role="img" aria-label="MNTC">
            <path d={LOGO_PATH} />
          </svg>
          <p className="muted">Maths N Tech Club · NIT Durgapur · Beyond Infinity since 2004.</p>
        </div>
        <nav aria-label="Footer" className="horizon-col">
          <p className="kicker">Stations</p>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="link">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="horizon-col">
          <p className="kicker">Transmit</p>
          {PHONES.map((p) => (
            <a key={p.number} href={`tel:${p.number.replace(/-/g, "")}`} className="link mono">
              {p.number} <span className="muted">· {p.name}</span>
            </a>
          ))}
          <a href={`mailto:${EMAIL}`} className="link mono">
            {EMAIL}
          </a>
        </div>
        <div className="horizon-col">
          <p className="kicker">Signals</p>
          {SOCIALS.map((s) => (
            <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" className="link">
              {s.label} <span className="muted mono">{s.handle} ↗</span>
            </a>
          ))}
        </div>
      </div>
      <div className="wrap horizon-base mono">
        <span>© 2004–{new Date().getFullYear()} Maths N Tech Club</span>
        <span>National Institute of Technology, Durgapur</span>
      </div>
    </footer>
  );
}
