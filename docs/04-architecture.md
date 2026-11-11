# 04 — Architecture

## Stack
Next.js 16 App Router · React 19 · TypeScript (strict) · Tailwind CSS v4 (tokens in `@theme`) · GSAP 3 + ScrollTrigger + `@gsap/react` ·
Motion (`motion/react`) · Lenis · Geist fonts · `clsx` + `tailwind-merge`.

### Server-only backend & API dependencies (`0 KB` client bundle impact)
Because the legacy portfolio deployment is being deactivated and this repository replaces it as the sole `https://nafisbd.com` origin, the following packages are installed strictly for RSC Markdown rendering (`src/components/ui/MarkdownBody.tsx`) and Next.js Route Handlers (`src/app/api/**`, `src/lib/server/**`, `src/lib/data/**`):
- `mongoose`: Shared MongoDB Atlas connection pool (`BlogPost`, `SocialPost`, `ChatMessage`, `FacebookCommentReply`, `FacebookMessage`).
- `@google/genai` + `slugify`: Daily AI blog generation (`/api/cron/daily-blog`, `/api/blog/generate`), persona portfolio chat (`/api/chat`), and Facebook comment/Messenger auto-replies (`/api/webhook/facebook`).
- `@aws-sdk/client-s3`: Cloudflare R2 S3-compatible cover-image mirroring (`src/lib/server/r2.ts`).
- `nodemailer` (`@types/nodemailer`): Dynamic server-only SMTP delivery for `/api/hire`.
- `react-markdown`, `remark-gfm`, `rehype-slug`, `rehype-highlight`: Server-rendered GFM Markdown + syntax highlighting on `/blog/[slug]` and `/projects/[slug]`.

None of these packages are ever imported by `"use client"` components; First-Load client JS on `/` stays at `~150.6 KB gz` (`< 180 KB` budget).

## Structure
```
src/
  app/                 layout.tsx (metadata, JSON-LD, providers), page.tsx, route pages
  components/
    layout/            Header, Footer, Cursor, ScrollProgress
    motion/            Providers, SmoothScroll, Reveal, ScrollFade, ScrubText, Magnetic  (reusable primitives)
    sections/          Hero, About, Skills, Projects, Experience, Contact
    ui/                SectionHeading and other presentational pieces
  data/content.ts      ALL copy + links (typed)
  lib/                 gsap.ts (single registration point), lenis.ts (scroll handle), utils.ts
  styles/globals.css   tokens, base, utilities
```

## Key decisions
1. **Server vs client**: pages and static text can be server components; anything with GSAP/Motion/state is `"use client"`.
   Keep client boundaries at section level; push static markup to server children where it doesn't hurt (e.g. footer is server).
2. **Single GSAP entry** (`@/lib/gsap`) registers plugins once and exports `MQ` media queries.
3. **Lenis ↔ GSAP**: Lenis `scroll` event calls `ScrollTrigger.update`; Lenis `raf` is driven by `gsap.ticker` with `lagSmoothing(0)`.
   Programmatic scroll goes through `scrollToTarget()` in `@/lib/lenis` so menus can lock/unlock scroll.
4. **Responsive motion** via `gsap.matchMedia()` — desktop pinned horizontal vs mobile stacked are different code paths, not CSS hacks.
5. **Content model**: `src/data/content.ts` is the only place copy lives. Components never hard-code strings (except UI microcopy).
6. **Images**: `next/image`; remote hosts allowed temporarily in `next.config.ts` — migrate to `/public/images` via `npm run assets`.
7. **SEO**: metadata + OG/Twitter + JSON-LD Person in root layout; add `sitemap.ts`, `robots.ts`, per-route metadata (P5/P6).
8. **No runtime CMS.** Blog may use MDX/files (decision in P5-01; record in `DECISIONS.md`).

## Verified baseline (2026-10-29)
`typecheck`, `lint`, `build` pass. Browser smoke test (Playwright/Chromium) at 360, 390, 768, 1440, 1920: no page errors,
no horizontal overflow, one `h1`, custom cursor only on fine pointers. Lessons already applied:
- Never scale a clipped container directly (widens mobile layout) — scale the inner image instead.
- Never join scrubbed words with ` `; use normal spaces so text can wrap.
- Pinned track left padding is aligned to `container-x` via `calc(max(0px,(100vw-88rem)/2)+…)`.
Not yet visually verified: project images (remote hosts were unreachable in the build sandbox) — run `npm run assets` locally first.

## Known baseline caveats (fix in tasks)
- `Projects` pinned track uses `overflow-x-auto` on the pin element as a no-JS fallback and sets `overflowX: hidden` under GSAP; verify no scrollbar flash (P3-03).
- `ScrollTrigger.refresh()` after fonts/images load is not yet wired (P1-06).
- Active nav relies on section IDs; `#contact` is not in the nav (decide in P2-04).
- Cursor uses a `set-state-in-effect` pattern with an eslint disable; refactor to `useSyncExternalStore` if desired (P2-02).
- Route stubs `/projects`, `/projects/[slug]`, `/privacy-policy`, `/terms` do not exist yet → nav/footers link to 404 until P5.

## Inner routes
Header/cursor/scroll are in the root layout; each inner page wraps itself in `PageShell` and starts with `PageHero`.
Full per-page designs and consistency rules: `docs/09-inner-pages-spec.md`.

## Adding a section (pattern)
1. Add data to `content.ts`. 2. Create `sections/Name.tsx` with `id`, `useGSAP({ scope })`, `matchMedia`. 3. Use `SectionHeading`.
4. Add to `page.tsx` and `nav`. 5. Update `docs/03-motion-spec.md` table. 6. Run all checklists.
