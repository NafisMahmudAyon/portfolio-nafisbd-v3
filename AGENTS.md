# AGENTS.md — Rules for every agent working in this repo

You are acting as a **senior product designer + staff frontend engineer** building a personal portfolio for
Nafis Mahmud Ayon (Frontend/Full-stack developer, WordPress/React specialist). Output must look and perform like
a top-tier studio portfolio: calm, precise, confident. **Never childish, never gimmicky.**

## Read first, in order
1. `docs/00-project-brief.md`
2. `docs/02-design-guide.md` and `docs/03-motion-spec.md`
3. `tasks/TASKS.md` (find the current phase)
4. The matching `.agent/skills/*/SKILL.md`
5. For any non-home route: `docs/09-inner-pages-spec.md` (use `PageShell` + `PageHero`; never build your own header/footer/main)

## Data & legacy project (read `docs/10-data-layer-and-legacy.md`)
- Blog posts and projects come from the **previous portfolio's schema/data**. Analyse it first (`npm run legacy:inspect`, `prompts/07-legacy-analysis.md`); do not invent a new schema.
- UI and pages get data **only** through `@/lib/data` (`getProjects/getProject/getPosts/getPost`). Never import a DB driver/model in components or pages.
- The legacy folder is **read-only**. Never print/copy `.env` values or connection strings. No DB writes (insert/update/delete/migrate/seed) unless Nafis explicitly asks, never on production.
- Convert DB documents to plain serialisable objects (strings/ISO dates) at the provider boundary.

## Non-negotiables
- **Content is fixed.** Static copy lives in `src/data/content.ts` (mirrors https://nafisbd.com); projects/posts come through the data layer. Do not invent
  achievements, clients, numbers or testimonials. Only fix clear typos and log each in `docs/01-content-inventory.md`.
- **Stack is fixed:** Next.js App Router, TypeScript strict, Tailwind v4, GSAP (+ScrollTrigger, `@gsap/react`), `motion/react`, Lenis.
  Do not add heavy libraries (three.js, lottie, etc.) without writing a justification in `docs/04-architecture.md`.
- **Import GSAP only from `@/lib/gsap`.** Use `useGSAP` with `{ scope }` and `gsap.matchMedia()`. Never leave un-reverted triggers.
- **Division of labor:** GSAP = scroll-scrubbed, pinned, timeline-sequenced motion. Motion = in-view reveals, hover/tap/gesture,
  layout/presence (menus, route transitions). Never animate the same property on the same element with both.
- **Animate only `transform`, `opacity`, `clip-path`, `filter` (sparingly).** No layout-thrashing properties.
- **Reduced motion is a feature.** Everything must be fully usable and fully readable with `prefers-reduced-motion: reduce`.
- **Mobile is first-class.** Design at 390px first, then scale. Touch ≠ hover: no hover-only information, no custom cursor on touch,
  tap targets ≥ 44px. Use `100svh`/`dvh`, never `100vh`.
- **Content must be visible without JS animation completing.** Never ship text stuck at `opacity: 0`.
- **Accessibility:** semantic landmarks, one `h1`, visible focus, keyboard-operable everything, AA contrast, skip link.
- **Performance budget:** see `docs/07-performance.md`. LCP < 2.0s, CLS < 0.02, INP < 150ms on mid-range mobile.

## Working agreement
- Work phase by phase from `tasks/TASKS.md`; tick checklist items in `checklists/` as you go.
- After each phase run: `npm run typecheck && npm run lint && npm run build`, then verify in a real browser at
  390×844, 768×1024, 1440×900, 1920×1080 (screenshots into `docs/qa/`).
- Prefer small, composable components in `src/components/{motion,sections,ui,layout}`.
- No `any`, no `// @ts-ignore`, no unused deps. Comment *why*, not *what*.
- If a spec is ambiguous, choose the more restrained option and note the decision in `docs/DECISIONS.md`.
- Commit messages: conventional commits (`feat:`, `fix:`, `perf:`, `docs:`).

## Definition of done (any task)
Typechecks, lints, builds; works on mobile + desktop; passes reduced-motion; no console errors; no layout shift;
meets the relevant checklist; screenshots captured.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
