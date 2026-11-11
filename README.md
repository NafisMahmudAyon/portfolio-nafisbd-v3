# NafisBD Portfolio v2 — Starter Kit

Immersive, scroll-driven redesign of https://nafisbd.com.
**Content stays the same. UI/UX, motion and interaction are rebuilt.**

Stack: Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger · Motion (Framer Motion) · Lenis

## Quick start

```bash
npm install
npm run assets     # optional: download current site images into /public/images
npm run dev        # http://localhost:3000
npm run typecheck && npm run lint && npm run build
```

## What is already working in this starter

| Area | State |
|---|---|
| Page shell, 6 sections (Hero, About, Skills, Projects, Experience, Contact) + Footer | Working baseline, real content |
| Lenis smooth scroll synced to GSAP ticker | Done |
| Motion primitives: `Reveal`, `ScrollFade`, `ScrubText`, `Magnetic` | Done |
| Custom cursor (fine pointers only), scroll progress bar, mobile menu | Done |
| Desktop pinned horizontal Projects; mobile vertical stack (`gsap.matchMedia`) | Done |
| Reduced-motion fallbacks | Done |
| Content in one typed file: `src/data/content.ts` | Done |
| `build`, `lint`, `typecheck` | Pass |

The baseline is deliberately a **foundation, not the finished design**. Antigravity's job is to take it to
award-level polish following `docs/` and `tasks/`.

## Where to start (for you)

1. Read `docs/00-project-brief.md` (5 min).
2. Open the folder in Antigravity.
3. Paste `prompts/00-master-prompt.md` as the first message. It points the agent at `AGENTS.md`, `docs/`, `tasks/` and `.agent/skills/`.
4. Work phase by phase: `tasks/TASKS.md`. Use the matching file in `prompts/` for each phase.
5. Gate every phase with `checklists/`.

## Using your previous project's database / schema

1. Copy `.env.example` → `.env.local` and set `LEGACY_PATH="C:\path\to\old-portfolio"`.
2. `npm run legacy:inspect` — read-only scan that writes `docs/legacy-analysis.md` (schema files, API routes, env var names, blog/project files). Secrets are never printed.
3. In Antigravity, paste `prompts/07-legacy-analysis.md` (with your path). The agent reads the real legacy code, maps its fields to the new
   `Project`/`Post` types, and builds a provider so the new site reads the **same data/schema** (`docs/10-data-layer-and-legacy.md`).
4. Pages only call `getProjects / getProject / getPosts / getPost` from `src/lib/data` — the DB is never touched by UI code.

## Folder map

```
AGENTS.md                  Rules every agent must follow (read first)
docs/                      Brief, content inventory, design guide, motion spec, architecture, UX, a11y, perf, QA, deploy,
                           and 09-inner-pages-spec (how /projects, /projects/[slug], /blog, legal pages are built and kept consistent)
prompts/                   Master prompt + one prompt per phase
tasks/TASKS.md             Phased backlog with IDs and acceptance criteria
checklists/                Per-phase and release gates
.agent/skills/             Reusable skills for Antigravity (scroll choreography, motion system, UI quality review)
.agent/rules/              Always-on workspace rules
src/                       Working code (app, components, data, lib, styles)
scripts/fetch-assets.mjs   Pulls current site images locally
scripts/inspect-legacy.mjs Read-only analyzer for the previous project (→ docs/legacy-analysis.md)
src/lib/data/              Data layer: types, repository interface, providers (static now; DB provider after legacy analysis)
```
