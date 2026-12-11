# MNTC Website

Official website of **Maths N Tech Club (MNTC), NIT Durgapur** — Next.js 16 (App Router), React 19, Tailwind CSS 4 and GSAP.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` / `npm start` | Production build / serve |
| `npm run lint` | ESLint (flat config, `eslint-config-next`) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run anveshan:pages` | Re-render the Anveshan flipbook pages from the PDF (needs `pdftoppm` + ImageMagick) |

Set `NEXT_PUBLIC_SITE_URL` (e.g. `https://mntc.example.org`) in production so Open Graph and sitemap URLs are absolute. On Vercel the production URL is used automatically.

## Where things live

The site is one 3D world (three.js + React Three Fiber) shaped like an ∞. Every page is a **station** on it; moving between pages flies the camera along the curve, and scrolling moves it within a station. All text, links and buttons are ordinary HTML on top of the 3D scene, so pages still work (and are indexed) without WebGL.

| Path | Content |
| --- | --- |
| `app/page.tsx`, `app/_origin/` | Homepage (Origin station): hero, who we are, pillars, numbers, latest event, photos. |
| `app/events/eventsData.ts` | **All events.** Category colours and date helpers are in `app/lib/events.ts`. |
| `app/team/teamData.ts` | **All team members** by year/batch. Photos go in `public/images/member images/…` (file names are case-sensitive on the server). Domain grouping (Core, Tech, Design…) is derived from the role in `app/team/domains.ts`. |
| `app/about/` | About page text, plus Mission/Vision/Values and FAQ in `milestones.ts`. The year rings come from the event dates (`app/lib/timeline.ts`). |
| `app/anveshan/` | Magazine reader; edition number, PDF path, contents and featured articles in `contents.ts`. Pages are generated into `public/anveshan/pages/`. |
| `app/hud/` | Everything around the pages: loader, corner HUD, map (`M` key), cursor, footer (`Horizon.tsx`: contact numbers, email and socials; update the coordinators each year). |
| `app/world/` | The 3D world: `World.tsx` (canvas, camera flights, effects), `path.ts` (the ∞ and station positions), `poses.ts` (camera per station and scroll), `stations/*` (one scene per page). |
| `app/ui/` | Small shared pieces: scroll reveal, decoding numbers, photo lightbox. |
| `app/globals.css` | Theme colours and shared classes (`display-xl/l/m/s`, `kicker`, `lede`, `panel`, `btn`, `chip`, `field`, `wrap`, `stage`, `section`). |
| `docs/` | Internal club documents (not served on the website). |

## Updating content

- **New event:** add an entry to `eventsList` in `app/events/eventsData.ts` and put the poster in `public/events/`, then run `npm run textures`. Use an ISO `date` (`"2026-03-14"`); set `registerUrl` (e.g. a Google Form) and it shows a *Register* button while the event is upcoming. A detail page at `/events/<id>` and a poster in the galaxy are generated automatically.
- **Team changes:** edit `app/team/teamData.ts`, add photos, then run `npm run textures`.
- **New Anveshan edition:** replace the PDF in `public/anveshan/`, run `npm run anveshan:pages`, and update `app/anveshan/contents.ts` (edition, PDF path, contents, featured articles).
- **Images:** keep photos small (about 600 px for avatars, 1600 px for gallery images). Run `npm run images` to shrink oversized ones.
- **3D textures:** `npm run textures` writes small WebP copies of posters, gallery photos and avatars into `public/tex/` for the 3D scenes (needs ImageMagick). Run it after adding or changing images.

## Behaviour notes

- **3D or 2D:** a tiny script in `<head>` (`app/hud/boot.ts`) decides before the first paint. Browsers without WebGL, visitors with *reduced motion* on, and very low-memory devices get a 2D version with the same content and features. Phones get a lighter 3D setting.
- **Loader** plays once per browser session (`sessionStorage` key `mntc-booted`), only in 3D. Click or press any key to skip it.
- **Links between 3D and HTML:** 3D objects talk to the pages through window events (`mntc:navigate`, `mntc:photo`, `mntc:member`, `mntc:book`); filters, search, the team year and the magazine page live in the URL so views can be shared.
