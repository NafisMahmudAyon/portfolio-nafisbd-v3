# 09 — Inner Pages Spec (/projects, /projects/[slug], /blog, /privacy-policy, /terms)

Goal: every page feels like the same site as the home page — same chrome, same type, same motion language — while
being calmer (inner pages are for reading and browsing, so **less choreography than home**: no pinning, no marquee).

**Data:** all inner pages get projects/posts through `@/lib/data` (`getProjects`, `getProject`, `getPosts`, `getPost`) — see
`docs/10-data-layer-and-legacy.md`. Pages are server components; the DB/legacy schema is hidden behind the provider. Where this spec says
"ask Nafis for the full list / blog source", the answer is: **it comes from the legacy project — analyse it first (Phase 0.5).**

## 1. How consistency is enforced (rules + shared code)

**Shared by construction (already in the repo)**
| Piece | Where | Effect |
|---|---|---|
| Header, mobile menu, custom cursor, scroll progress, Lenis, MotionConfig | `src/app/layout.tsx` | Same chrome on every route automatically |
| `<PageShell>` | `components/layout/PageShell.tsx` | `main#main` + header clearance + Footer. **Every inner page is wrapped in it** |
| `<PageHero>` | `components/ui/PageHero.tsx` | Breadcrumb/back link, eyebrow, H1, intro — same type scale + reveal rhythm |
| `<SectionHeading>` | `components/ui/SectionHeading.tsx` | Numbered eyebrow + H2 for sections within a page |
| `Reveal`, `ScrollFade`, `Magnetic` | `components/motion/` | The only entrance/hover motion primitives |
| Tokens | `styles/globals.css` `@theme` | Colours, type scale, easing, spacing |
| Content | `data/content.ts` | Projects/nav/footer come from one source |

**Rules (also in `AGENTS.md`)**
1. A page = `<PageShell>` → `<PageHero>` → sections. No page builds its own header/footer/`main`.
2. Use only tokens. No new colours, fonts, radii (999 / 24 / 16 / 8) or easings.
3. Same container (`container-x`) and vertical rhythm (`section-y`) everywhere.
4. Same components for the same job: project card = one shared `ProjectCard` (task: extract from `Projects.tsx` into `components/ui/ProjectCard.tsx`, with a `variant="rail" | "grid"`), tag chip = one `Chip`, link = one underline style.
5. Motion budget on inner pages: `Reveal` for blocks, optional one scrubbed element (e.g. reading progress). No pin, no marquee, no parallax on text.
6. Any new reusable piece goes in `components/ui` and is listed here.
7. Review step: screenshot the new page next to Home at 390 and 1440; if it looks like a different site, fix before merging.

## 2. Page designs

### /projects — "All projects"
- `PageHero`: eyebrow "Projects", title "Things I've built so far" (same words as home), no intro unless provided.
- **Tag filter bar** (chips from the union of `tags`; "All" first). Sticky under the header on desktop, horizontally scrollable on mobile (snap, no wrap). Filtering animates with Motion `layout` + `AnimatePresence` (fade/scale 0.98, 300ms). Reduced motion: instant.
- **Grid**: 1 col < 768, 2 cols ≥ 768 (cards 16:10). Cards = shared `ProjectCard variant="grid"`: image well, index number, title, 3-line description, hashtags, "Live Preview ↗".
- Card click → `/projects/[slug]` when `detail` exists, otherwise opens `live` in a new tab (as on home).
- Desktop: fine-pointer tilt + cursor label "View" (same as home cards). Touch: press state only.
- Bottom: big link "Back to home →" in the same style as "See More Projects".
- Data: all projects from `content.ts`. The live site has more than five — **ask Nafis for the full list; do not invent entries.**

### /projects/[slug] — Project detail
Layout (desktop, 12-col): 
1. `PageHero` with back link "All projects", title = project title, intro = description.
2. **Meta rail** (cols 1–4, sticky): tags as chips, "Live Preview ↗" primary pill, optional fields only if present in data (`role`, `year`, `stack`) — render nothing if absent.
3. **Media** (cols 5–12): large image well with clip-path reveal on scroll (same effect as About portrait). Additional screenshots stack below if `gallery` exists.
4. **Body**: description paragraphs; optional sections (challenge / approach / result) only when real content exists — otherwise omitted, never filler.
5. **Next project**: full-width block, oversized title with arrow, hover fills accent; links to the next slug (wraps).
Mobile: single column; meta rail becomes a row of chips under the hero; CTA full-width pill.
- Implement with `generateStaticParams` from `projects.items`, `generateMetadata` (title, description, OG image = project image), `notFound()` for unknown slug.
- Extend the `Project` type with optional `role?`, `year?`, `stack?`, `gallery?`, `body?: string[]` — all optional.
- Start with ComboBlocks (it already has `detail: "/projects/comboblocks"`), then give the other four a detail page by setting `detail`.

### /blog — Index
- `PageHero`: eyebrow "Tech Blog", title as on live site. 
- **List, not cards**: one row per post — index `01`, title (large), date + reading time (mono), tags; hairline between rows; row hover shifts the title 8px and shows an accent arrow; whole row is the link. This matches the Experience/Skills hairline language.
- Pagination or "Load more" only if > ~12 posts.
- Source: existing posts at https://nafisbd.com/blog — confirm with Nafis whether to store as MDX in `/content/blog` (recommended, static, no CMS) or fetch from the old source. Record in `DECISIONS.md`.

### /blog/[slug] — Post
- `PageHero` (title, date, reading time, tags), then a **reading column** `max-w-[68ch]`, centred on desktop with an optional sticky table of contents in the right gutter ≥ 1280px.
- **Prose styles**: define one `.prose-site` class in `globals.css` using tokens: body 17–18px/1.7 `fg`-muted-mix, h2/h3 tracking −0.03em, links underlined with `decoration-line` → accent on hover, blockquote with 2px accent left border, inline code mono on `elevated`, code blocks `elevated` with 1px `line` border and horizontal scroll (never wrap), images full column width with 16px radius.
- Reading progress = the existing top `ScrollProgress` (no second bar). Next/previous post links at the end.
- Metadata per post (`generateMetadata`), `Article` JSON-LD.

### /privacy-policy and /terms — Legal
- Same `Prose` template as blog posts, **text copied verbatim** from the live pages (https://nafisbd.com/privacy-policy, /terms).
- `PageHero` with eyebrow "Legal", title, "Last updated" line only if the original has a date.
- Desktop: sticky contents list (anchors from h2s) in a left rail; mobile: collapsed `<details>` list at top.
- No decorative motion beyond `Reveal` on the hero. Print styles: hide header/footer, black on white.

### Shared states
- `not-found.tsx` and `error.tsx`: `PageShell` + `PageHero` ("404", "Page not found", back-home link) — identical language to the rest.
- Loading: none needed (static); if added, use a thin top bar, not spinners.

## 3. Navigation behaviour across routes
- Header nav items with `#hash` hrefs must become `/#hash` when not on `/` (the home-only smooth scroll handler only runs on `/`). Task P4-02.
- "Blog" in the nav is active (`aria-current`) on `/blog/*`; "Projects" is active on `/projects/*`.
- Footer links resolve to real pages after Phase 5.
- Page transitions (P4-01): 600ms clip-path wipe via `AnimatePresence`; scroll restored on back/forward; hash links scroll after the transition ends.

## 4. Build order (maps to `tasks/TASKS.md`)
1. P4-01/02 transition + cross-route nav → 2. Extract `ProjectCard`, `Chip`, `Prose` (P5-00) → 3. `/projects` (P5-02) → 4. `/projects/[slug]` (P5-03) → 5. Legal pages (P5-04) → 6. Blog index + post (P5-01) → 7. `not-found`/`error` (P5-05).

## 5. Acceptance (per page)
- Wrapped in `PageShell`/`PageHero`; only tokens + shared components used.
- Works at 390 / 768 / 1440 / 1920; no horizontal scroll; keyboard + reduced-motion pass.
- Side-by-side screenshot with Home looks like the same site.
- Metadata, canonical and sitemap entry present; old URLs unchanged.
