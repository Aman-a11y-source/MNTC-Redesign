#!/usr/bin/env node
/**
 * Shrink oversized photos in public/ in place (same file names, so no code changes).
 *
 *   npm run images            resize anything too large
 *   npm run images -- --check list oversized files and exit 1 (changes nothing)
 *
 * Needs ImageMagick (`magick`) on PATH. Safe to re-run: files already within limits are skipped.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";

const RULES = [
  { dir: "public/images/member images", max: 600 }, // team avatars (shown ≤160px)
  { dir: "public/images", max: 1600 },
  { dir: "public/events", max: 1600 },
  { dir: "public/home", max: 1600 },
];
const EXT = /\.(jpe?g|png)$/i;
const QUALITY = "82";
const check = process.argv.includes("--check");

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]));

// Most specific rule wins (member images before the generic public/images rule).
const limitFor = (file) => RULES.find((r) => file.startsWith(r.dir + "/"))?.max;
const files = [...new Set(RULES.flatMap((r) => walk(r.dir)))].filter((f) => EXT.test(f));

let changed = 0;
let saved = 0;
const oversized = [];

for (const file of files) {
  const max = limitFor(file);
  const [w, h] = execFileSync("magick", ["identify", "-format", "%w %h", `${file}[0]`]).toString().split(" ").map(Number);
  if (Math.max(w, h) <= max) continue;
  if (statSync(file).size < 60 * 1024) continue; // dimensions over the limit, but already tiny on disk
  const before = statSync(file).size;
  const out = join(tmpdir(), `mntc-img-${process.pid}${file.slice(file.lastIndexOf("."))}`);
  const args = [file, "-auto-orient", "-resize", `${max}x${max}>`, "-strip"];
  if (/\.jpe?g$/i.test(file)) args.push("-quality", QUALITY, "-interlace", "JPEG");
  execFileSync("magick", [...args, out]);
  const after = statSync(out).size;
  // Already heavily compressed files can grow when re-encoded: keep the original then.
  if (after >= before) {
    rmSync(out);
    if (!check) console.log(`kept     ${relative(".", file)}  (${w}×${h}, already small: ${(before / 1024).toFixed(0)} KB)`);
    continue;
  }
  oversized.push(`${relative(".", file)} (${w}×${h}, limit ${max}px)`);
  if (check) {
    rmSync(out);
    continue;
  }
  try {
    renameSync(out, file);
  } catch {
    copyFileSync(out, file); // tmpdir on another filesystem
    rmSync(out);
  }
  saved += before - after;
  changed++;
  console.log(`resized  ${relative(".", file)}  ${w}×${h} → ≤${max}px  (${(before / 1024).toFixed(0)} KB → ${(after / 1024).toFixed(0)} KB)`);
}

if (check) {
  if (oversized.length) {
    console.log(`${oversized.length} oversized image(s):\n  ` + oversized.join("\n  ") + "\nRun `npm run images` to fix.");
    process.exit(1);
  }
  console.log(`All ${files.length} images are within limits.`);
} else {
  console.log(changed ? `Resized ${changed} image(s), saved ${(saved / 1048576).toFixed(1)} MB.` : `All ${files.length} images are within limits.`);
}
