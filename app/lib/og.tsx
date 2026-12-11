import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { LOGO_PATH, LOGO_VIEWBOX } from "../components/logoPath";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const CYAN = "#00FFDF";
const PURPLE = "#7C3AED";

/**
 * An image from /public (e.g. "/events/BRAINDARTS.png") as a JPEG data URI.
 * Converted with sharp because the share-card renderer can't read WebP.
 */
export async function imageDataUri(url: string) {
  const path = join(/*turbopackIgnore: true*/ process.cwd(), "public", decodeURIComponent(url));
  try {
    const jpg = await sharp(await readFile(path)).resize({ height: 640, withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer();
    return `data:image/jpeg;base64,${jpg.toString("base64")}`;
  } catch {
    return undefined; // missing image: render the card without it
  }
}

interface OgCard {
  eyebrow: string;
  title: string;
  subtitle?: string;
  /** data URI of a portrait image shown on the right */
  image?: string;
  tone?: "cyan" | "purple";
}

/** Branded 1200×630 share card in the site theme. */
export async function renderOg({ eyebrow, title, subtitle, image, tone = "cyan" }: OgCard) {
  const font = await readFile(join(/*turbopackIgnore: true*/ process.cwd(), "assets/fonts/SpaceGrotesk-Bold.woff"));
  const accent = tone === "cyan" ? CYAN : PURPLE;
  const titleSize = title.length > 28 ? 64 : title.length > 16 ? 80 : 96;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#07060b",
          backgroundImage: `radial-gradient(circle at 15% 20%, ${PURPLE}40, transparent 45%), radial-gradient(circle at 90% 90%, ${CYAN}26, transparent 45%)`,
          fontFamily: "Space Grotesk",
          color: "#fff",
          padding: 64,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "space-between" }}>
          <svg width="180" height="59" viewBox={LOGO_VIEWBOX}>
            <defs>
              <linearGradient id="mntc-og" x1="0" y1="0" x2="413" y2="136" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor={CYAN} />
                <stop offset="0.45" stopColor="#9FFFF3" />
                <stop offset="0.72" stopColor="#a78bfa" />
                <stop offset="1" stopColor={PURPLE} />
              </linearGradient>
            </defs>
            <path d={LOGO_PATH} fill="url(#mntc-og)" />
          </svg>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                alignSelf: "flex-start",
                padding: "8px 20px",
                borderRadius: 999,
                border: `2px solid ${accent}80`,
                background: `${accent}1a`,
                color: accent,
                fontSize: 24,
                letterSpacing: 4,
                textTransform: "uppercase",
              }}
            >
              {eyebrow}
            </div>
            <div style={{ fontSize: titleSize, lineHeight: 1.02, marginTop: 24, textTransform: "uppercase", letterSpacing: -1, maxWidth: image ? 640 : 1000 }}>
              {title}
            </div>
            {subtitle && <div style={{ fontSize: 32, color: "#9ca3af", marginTop: 20, maxWidth: image ? 640 : 1000 }}>{subtitle}</div>}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 24, color: "#9ca3af" }}>
            <div style={{ width: 64, height: 4, borderRadius: 4, background: `linear-gradient(90deg, ${PURPLE}, ${CYAN})` }} />
            Maths N Tech Club · NIT Durgapur
          </div>
        </div>

        {image && (
          <div style={{ display: "flex", alignItems: "center", marginLeft: 48 }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img
              src={image}
              width={372}
              height={500}
              style={{ objectFit: "cover", borderRadius: 24, border: `3px solid ${accent}66`, boxShadow: `0 0 60px ${accent}40` }}
            />
          </div>
        )}
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Space Grotesk", data: font, weight: 700, style: "normal" }] }
  );
}
