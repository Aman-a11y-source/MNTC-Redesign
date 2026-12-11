import type { ReactNode } from "react";
import Reveal from "./Reveal";

/** Section heading used on every page: eyebrow, title (h2), optional text. */
export default function SectionHead({ id, eyebrow, title, text, className = "" }: { id?: string; eyebrow: string; title: ReactNode; text?: ReactNode; className?: string }) {
  return (
    <Reveal className={`section-head ${className}`}>
      <p className="kicker">{eyebrow}</p>
      <h2 id={id} className="display-l">
        {title}
      </h2>
      {text && <p className="lede">{text}</p>}
    </Reveal>
  );
}
