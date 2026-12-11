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

| Path | Content |
| --- | --- |
| `app/page.tsx`, `app/HomeClient.tsx` | Homepage and its text (hero lines, sections, pillars, featured events, gallery). |
| `app/events/eventsData.ts` | **All events.** The homepage features the ids in `FEATURED_EVENT_IDS`. Category colours and date helpers are in `app/lib/events.ts`. |
| `app/team/teamData.ts` | **All team members** by year/batch. Photos go in `public/images/member images/…` (file names are case-sensitive on the server). |
| `app/about/` | About page text, plus Mission/Vision/Values and FAQ in `milestones.ts`. Every image in `public/images/about-dome/` appears in the 3D dome automatically. |
| `app/anveshan/` | Magazine page; edition number, PDF path, contents and featured articles in `contents.ts`. Flipbook pages are generated into `public/anveshan/pages/`. |
| `app/components/Footer.tsx` | Footer contact numbers, email and social links (update the coordinators each year). |
| `app/globals.css` | Theme colours and the shared type/spacing classes (`page-title`, `section-title`, `card-title`, `body-copy`, `eyebrow`, `btn-neon`, `container-site`, `section-y`, …). Use these instead of ad-hoc sizes so pages stay consistent. |
| `app/components/` | Shared UI: menu, footer, page transition, intro loader, custom cursor, scroll reveal, flipbook, … |
| `docs/` | Internal club documents (not served on the website). |

## Updating content

- **New event:** add an entry to `eventsList` in `app/events/eventsData.ts` and put the poster in `public/events/`. Use an ISO `date` (`"2026-03-14"`); set `registerUrl` (e.g. a Google Form) and it shows a *Register* button and the countdown banner while the event is upcoming. A detail page at `/events/<id>` is generated automatically.
- **Team changes:** edit `app/team/teamData.ts`; the order in the file is the order on the page.
- **New Anveshan edition:** replace the PDF in `public/anveshan/`, run `npm run anveshan:pages`, and update `app/anveshan/contents.ts` (edition, PDF path, contents, featured articles).
- **Images:** keep photos small (about 600 px for avatars, 1600 px for gallery images). Run `npm run images` to shrink oversized ones.

## Behaviour notes

- **Intro loader** plays once per browser session (`sessionStorage` key `mntc-intro-seen`). It is skipped for users with *reduced motion* enabled. Click or press any key to skip it.
- **Page transitions:** use `TransitionLink` for internal links, so the curtain animation plays and Cmd/Ctrl-click still opens a new tab.
- **Reduced motion:** scroll animations, the intro and the transitions are switched off when the OS setting is on.
