import Link from "next/link";
import { LOGO_PATH, LOGO_VIEWBOX } from "./logoPath";

const PHONES = [
  { number: "+91-9555459764", name: "Vishesh" },
  { number: "+91-7365006122", name: "Jeet" },
];
const EMAIL = "mntcnitd@gmail.com";
const SOCIALS = [
  { label: "Facebook", href: "https://www.facebook.com/mathsntechclub/" },
  { label: "Instagram", href: "https://www.instagram.com/mntc.nitd/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/maths-n-tech-club-nit-durgapur/" },
];
const PAGES = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Anveshan", href: "/anveshan" },
  { label: "Events", href: "/events" },
  { label: "Our Team", href: "/team" },
];

/** Footer on every page. */
export default function Horizon() {
  return (
    <footer className="horizon" data-ui>
      <div className="horizon-planet" aria-hidden="true" />
      <div className="wrap horizon-grid">
        <div className="horizon-brand">
          <svg viewBox={LOGO_VIEWBOX} className="horizon-logo" role="img" aria-label="MNTC">
            <path d={LOGO_PATH} />
          </svg>
          <p className="muted">Maths N Tech Club, NIT Durgapur. Beyond Infinity.</p>
        </div>
        <div className="horizon-col">
          <p className="kicker">Our Social Links</p>
          {SOCIALS.map((s) => (
            <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer" className="link">
              {s.label} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
        <div className="horizon-col">
          <p className="kicker">Contact Us On</p>
          {PHONES.map((p) => (
            <a key={p.number} href={`tel:${p.number.replace(/-/g, "")}`} className="link mono">
              {p.number} <span className="muted">({p.name})</span>
            </a>
          ))}
          <a href={`mailto:${EMAIL}`} className="link mono">
            {EMAIL}
          </a>
        </div>
        <nav aria-label="Footer" className="horizon-col">
          <p className="kicker">Visit Our Other Pages</p>
          {PAGES.map((l) => (
            <Link key={l.href} href={l.href} className="link">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="wrap horizon-base mono">
        <span>© {new Date().getFullYear()} Maths N Tech Club, NIT Durgapur. All rights reserved.</span>
      </div>
    </footer>
  );
}
