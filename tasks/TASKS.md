# TASKS — Phased Backlog

Legend: **[x]** done in starter · **[ ]** to do. Each task has acceptance criteria (AC). Work in order; gate each phase with its checklist.

## Phase 0 — Setup (≈0.5 day) · checklist `00-setup`
- [x] P0-01 Scaffold Next 16 + TS + Tailwind 4 + GSAP + Motion + Lenis; build/lint/typecheck pass.
- [x] P0-02 `npm install`, `npm run assets`, confirm dev server runs. AC: no console errors on `/`.
- [x] P0-03 Init git, `.env` not needed; set up Vercel preview. AC: preview URL live.
- [x] P0-04 Read `docs/` fully; list questions in `docs/DECISIONS.md`. AC: open content questions (inventory) answered or defaulted.

## Phase 0.5 — Legacy analysis & data layer (≈1–2 days) · spec: `docs/10-data-layer-and-legacy.md` · prompt `07-legacy-analysis`
Do this right after Phase 0 so blog/projects data is real before Phase 5.
- [x] P0-05a Data layer scaffold: `src/lib/data` (types, repository, static provider, `DATA_SOURCE` switch); Home reads projects through it; `legacy:inspect` script.
- [x] P0-05 Set `LEGACY_PATH` (`.env.local`) and run `npm run legacy:inspect`. AC: `docs/legacy-analysis.md` generated, no secrets in it.
- [x] P0-06 Read the real legacy source (models, API routes, blog/project pages, admin forms). AC: findings summary (≤25 lines) at top of `docs/legacy-analysis.md`.
- [x] P0-07 Fill Field mapping tables (`docs/10` §4) and log the data-source decision in `docs/DECISIONS.md`. AC: every Project/Post field mapped or flagged.
- [x] P0-08 Implement the provider (`src/lib/data/<source>.ts`), register it, set `DATA_SOURCE`, add env NAMES to `.env.example`. AC: `getProjects()` / `getPosts()` return real data; drafts excluded; DB failure behaviour defined.
- [x] P0-09 `app/api/revalidate/route.ts` (secret-protected) if DB is source of truth. AC: POST with secret refreshes `/`, `/projects`, `/blog`.
- [x] P0-10 Verify counts and slugs against the legacy site; add redirects for any URL differences. AC: no old public URL 404s.

## Phase 1 — Foundation & Hero (≈1–1.5 days) · checklist `01-foundation`
- [x] P1-01 Tokens, layout shell, providers, Lenis↔GSAP sync.
- [x] P1-02 **Intro sequence**: ≤1.2s name lockup reveal, once per session (`sessionStorage`), skippable, never blocks LCP; reduced-motion = none. AC: no CLS; content visible if JS fails.
- [x] P1-03 **Hero polish**: refine type scale, add subtle role line rotator only if copy-faithful (otherwise skip), improve spotlight (touch-friendly `quickTo`), scroll cue pause offscreen. AC: reviewed on 390 and 1440.
- [x] P1-04 **Header polish**: hide-on-scroll-down/show-on-scroll-up, active indicator, Esc closes menu, focus trap + restore, safe-area insets. AC: keyboard + screen-reader pass.
- [x] P1-05 **Local assets**: switch images to `/public/images/*` via `npm run assets`; remove `remotePatterns`; add blur placeholders. AC: no remote image requests except ComboBlocks logo (or copy it too).
- [x] P1-06 **Refresh strategy**: `ScrollTrigger.refresh()` after `document.fonts.ready` and image load; debounce resize. AC: no trigger misalignment after load.

## Phase 2 — Core sections polish (≈2 days) · checklist `02-sections`
- [x] P2-01 About, Skills, Experience, Contact baselines.
- [x] P2-02 **Custom cursor v2**: states for link/media/drag/text, `quickTo`, hides on touch, respects reduced motion; refactor set-state-in-effect. AC: 60fps, no cursor on touch.
- [x] P2-03 **Mobile menu**: stagger, backdrop, focus trap, scroll lock verified on iOS Safari. AC: no scroll bleed.
- [x] P2-04 **Nav**: decide `#contact` in nav; "Resume" button; active state accuracy at section boundaries. AC: correct highlight during fast scroll.
- [x] P2-05 **About**: real portrait, caption/meta rail, social links with hover states; sticky portrait tested for overflow.
- [x] P2-06 **Skills**: chip hover glow, drag-to-nudge marquee on touch, optional category filter (no new content). AC: reduced-motion static layout.
- [x] P2-07 **Experience**: sticky date rail on desktop, role-card hover, stack chips overflow handled on 360px.
- [x] P2-08 **Contact**: tonal background shift on scroll, copy-email button with toast, WhatsApp quick link (content already exists). AC: all CTAs tracked-free & accessible.

## Phase 3 — Signature interactions (≈2–3 days) · checklist `03-interactions`
- [x] P3-01 **Projects pinned scroller v2**: per-card parallax of image vs text, active-card scale, progress with count (`01/05`), snap-feel via eased scrub. AC: no jank at 4× CPU throttle.
- [x] P3-02 **Project card hover**: fine-pointer tilt (±4°) + spotlight; touch = press state only.
- [x] P3-03 **Pin hardening**: resize/orientation, `invalidateOnRefresh`, no overflow flash, works with Lenis anchors, no gap before/after pin.
- [x] P3-04 **Mobile projects**: stacked cards with in-view parallax; optional swipe gallery per card only if it doesn't fight page scroll.
- [x] P3-05 **Scroll-driven transitions between sections**: tonal bg shifts, line draw dividers, section index counters.
- [x] P3-06 **Touch interactions**: marquee drag w/ inertia, hero touch spotlight tuning, haptic-free press animations.
- [x] P3-07 **Footer wordmark** large `NAFISBD` reveal/parallax at page end.
- [x] P3-08 **Hide/Fade/Show content** pass using `ScrollFade`/scrubbed timelines at ≤1 per section.
- [x] P3-09 **Smooth anchor/route scroll**: honour `#hash` on load, offset for header.

## Phase 4 — Routes & transitions (≈1.5 days) · checklist `02-sections` (routes)
- [x] P4-01 Page transition wrapper (Motion `AnimatePresence` + clip-path wipe), scroll restoration.
- [x] P4-02 Shared header/footer across routes; hash links from other routes go to `/#section`.

## Phase 5 — Secondary pages (≈2 days) · spec: `docs/09-inner-pages-spec.md`
- [x] P5-00a `PageShell` + `PageHero` shared components created (blog placeholder already uses them).
- [x] P5-00 Extract shared `ProjectCard` (rail/grid variants), `Chip`, and `.prose-site` styles. AC: Home and /projects use the same card component.
- [x] P5-01 `/blog` + `/blog/[slug]`: read posts via `getPosts()`/`getPost()` (data layer, Phase 0.5) — NOT directly from a DB. Sanitised/typed body rendering per `docs/10` §6, `generateStaticParams` + `revalidate`, reading-width typography, code blocks.
- [x] P5-02 `/projects`: all projects via `getProjects()`, tag filter.
- [x] P5-03 `/projects/[slug]`: via `getProject(slug)` + `generateStaticParams`; detail template (hero image, description, tags, live link, next project). Start with ComboBlocks.
- [x] P5-04 `/privacy-policy`, `/terms`: port text from live site verbatim.
- [x] P5-05 `not-found.tsx` and `error.tsx` styled to match.

## Phase 6 — SEO, A11y, Performance (≈1.5 days) · checklists `04-a11y-perf`, `05-release-gate`
- [x] P6-01 `sitemap.ts`, `robots.ts`, `manifest.ts`, favicons, OG image check.
- [x] P6-02 JSON-LD enrich; per-route metadata.
- [x] P6-03 Accessibility audit & fixes (axe, keyboard, SR).
- [x] P6-04 Performance pass to budget (`docs/07-performance.md`); bundle analysis; lazy-load below-fold if needed.
- [x] P6-05 Reduced-motion full pass.
- [x] P6-06 Cross-browser/device QA matrix; screenshots in `docs/qa/`.

## Phase 7 — Launch
- [ ] P7-01 Release gate checklist all green.
- [ ] P7-02 Deploy to Vercel, connect `nafisbd.com`, redirects verified, submit sitemap.
- [ ] P7-03 Post-launch: monitor Web Vitals, fix regressions.
