#!/usr/bin/env node
/**
 * Render the Anveshan magazine PDF into lightweight WebP page images for the flipbook.
 *
 *   npm run anveshan:pages [-- path/to/file.pdf]
 *
 * Needs `pdftoppm` (poppler-utils) and ImageMagick (`magick`) on PATH.
 * Output: public/anveshan/pages/page-001.webp … and public/anveshan/pages/pages.json
 * Re-run whenever the PDF changes.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const PAGE_HEIGHT = 1400; // px – sharp on retina phones, small enough to stay fast
const QUALITY = 72;

const pdf = resolve(process.argv[2] ?? "public/anveshan/Anveshan_2025.pdf");
const outDir = resolve("public/anveshan/pages");
const work = mkdtempSync(join(tmpdir(), "anveshan-"));

try {
  console.log(`Rendering ${pdf} …`);
  execFileSync("pdftoppm", ["-png", "-scale-to-y", String(PAGE_HEIGHT), "-scale-to-x", "-1", pdf, join(work, "p")], {
    stdio: "inherit",
  });

  const rendered = readdirSync(work).filter((f) => f.endsWith(".png")).sort();
  if (rendered.length === 0) throw new Error("pdftoppm produced no pages");

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  let width = 0;
  let height = 0;
  let total = 0;
  rendered.forEach((file, i) => {
    const name = `page-${String(i + 1).padStart(3, "0")}.webp`;
    const dest = join(outDir, name);
    execFileSync("magick", [join(work, file), "-strip", "-quality", String(QUALITY), "-define", "webp:method=6", dest]);
    if (i === 0) {
      const [w, h] = execFileSync("magick", ["identify", "-format", "%w %h", dest]).toString().trim().split(" ").map(Number);
      width = w;
      height = h;
    }
    total += statSync(dest).size;
  });

  writeFileSync(join(outDir, "pages.json"), JSON.stringify({ count: rendered.length, width, height }, null, 2) + "\n");
  console.log(`Wrote ${rendered.length} pages (${width}x${height}), ${(total / 1048576).toFixed(1)} MB total → ${outDir}`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
