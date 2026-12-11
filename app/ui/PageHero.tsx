import type { ReactNode } from "react";

/** The hero at the top of every page: eyebrow, title, intro line, buttons, and a hint for the 3D scene. */
export default function PageHero({
  eyebrow,
  title,
  lede,
  actions,
  hint,
}: {
  eyebrow: string;
  title: ReactNode;
  lede?: ReactNode;
  actions?: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <section className="hero wrap">
      <div className="enter">
        <p className="kicker">{eyebrow}</p>
        <h1 className="display-xl">{title}</h1>
        {lede && <p className="lede">{lede}</p>}
        {actions && <div className="hero-actions">{actions}</div>}
        {hint && <p className="hint only-3d">{hint}</p>}
      </div>
    </section>
  );
}
