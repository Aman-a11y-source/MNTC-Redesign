import pagesInfo from "@/public/anveshan/pages/pages.json";
import { ANVESHAN_PAGES } from "./contents";

/** The magazine as a book: spread 0 is the closed cover (page 1); spread s shows pages 2s | 2s+1. */
export const PAGE_COUNT = pagesInfo.count;
export const PAGE_W = pagesInfo.width;
export const PAGE_H = pagesInfo.height;
export const MAX_SPREAD = Math.floor(PAGE_COUNT / 2);

export const pageUrl = (n: number) => (n >= 1 && n <= PAGE_COUNT ? `${ANVESHAN_PAGES}/page-${String(n).padStart(3, "0")}.webp` : null);
export const spreadOf = (page: number) => Math.max(0, Math.min(MAX_SPREAD, Math.floor(page / 2)));
export const pagesOf = (spread: number) => (spread === 0 ? [1] : [2 * spread, 2 * spread + 1].filter((p) => p <= PAGE_COUNT));
export const clampSpread = (s: number) => Math.max(0, Math.min(MAX_SPREAD, s));
