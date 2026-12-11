import Image from "next/image";
import "./about.css";

/**
 * Abstract backdrop for the About hero: club photos as small tiles on a tilted plane,
 * desaturated and washed in the theme colours, drifting slowly. Decorative only:
 * nothing here is meant to be looked at photo by photo.
 */
export default function PhotoWall({ images }: { images: string[] }) {
  if (images.length === 0) return null;
  const COLS = 8;
  const ROWS = 8;
  // Offset each column's start so neighbouring tiles rarely repeat the same photo.
  const columns = Array.from({ length: COLS }, (_, c) =>
    Array.from({ length: ROWS }, (_, r) => images[(c * 5 + r * 3) % images.length])
  );
  return (
    <div aria-hidden="true" className="about-wall">
      <div className="about-wall__plane">
        {columns.map((col, c) => (
          <div key={c} className={`about-wall__col ${c % 2 ? "about-wall__col--down" : ""}`}>
            {[...col, ...col].map((src, r) => (
              <div key={r} className="about-wall__tile">
                <Image src={src} alt="" fill sizes="180px" className="object-cover" />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="about-wall__tint" />
      <div className="about-wall__fade" />
    </div>
  );
}
