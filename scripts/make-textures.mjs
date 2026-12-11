#!/usr/bin/env node
/**
 * Small WebP copies of site images for the 3D world (GPU memory is much tighter than
 * the browser's image cache, especially on phones).
 *
 *   npm run textures
 *
 * Writes public/tex/<same path>.webp, e.g. public/events/MATRIX.jpeg → public/tex/events/MATRIX.webp.
 * Use texUrl() from app/world/textures.ts to get the path. Needs ImageMagick (`magick`).
 * Safe to re-run: up-to-date files are skipped.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";

const RULES = [
  { dir: "public/events", args: ["-resize", "768x768>"] },
  { dir: "public/images/landing-gallery", args: ["-resize", "768x768>"] },
  // Avatars: centred square, so they fit the round star sprites.
  { dir: "public/images/member images", args: ["-resize", "256x256^", "-gravity", "center", "-extent", "256x256"] },
];
const EXT = /\.(jpe?g|png)$/i;

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]));

let made = 0, skipped = 0;
for (const rule of RULES) {
  for (const src of walk(rule.dir).filter((f) => EXT.test(f))) {
    const out = join("public/tex", src.slice("public/".length)).replace(EXT, ".webp");
    if (existsSync(out) && statSync(out).mtimeMs >= statSync(src).mtimeMs) {
      skipped++;
      continue;
    }
    mkdirSync(dirname(out), { recursive: true });
    execFileSync("magick", [src, "-auto-orient", ...rule.args, "-strip", "-quality", "80", out]);
    made++;
  }
}
console.log(`textures: ${made} written, ${skipped} up to date`);
