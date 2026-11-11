---
name: legacy-data-migration
description: Analyse the previous portfolio project (schema, DB, API routes, admin, content format) read-only and reuse its data in the new Next.js site through the src/lib/data repository layer. Use before building /blog, /projects or any page that needs posts/projects.
---

# Legacy Data Migration

## Inputs
`LEGACY_PATH` (old project folder on this PC). Spec: `docs/10-data-layer-and-legacy.md`. Prompt: `prompts/07-legacy-analysis.md`.

## Procedure
1. `npm run legacy:inspect -- "<LEGACY_PATH>"` → `docs/legacy-analysis.md` (a **map**, not the truth).
2. Read the real files it lists: models/schemas, API routes/server actions for posts+projects, public blog/project pages, admin forms.
   Admin forms reveal required fields, slug generation, draft/publish rules, image upload and rich-text format.
3. Summarise findings (≤ 25 lines) and fill the Field mapping tables (docs/10 §4). Flag unmappable fields; never invent.
4. Pick the data-source approach (docs/10 §3). Default: keep the legacy DB as source of truth, read-only. Log in `DECISIONS.md`.
5. Implement `src/lib/data/<source>.ts` implementing `ContentRepository`; copy legacy schemas verbatim into `src/lib/data/legacy-models/`
   when using an ORM; map to `Project`/`Post` with plain serialisable values; register in `index.ts`; env NAMES into `.env.example`.
6. Verify counts/slugs against the legacy site; add redirects for URL differences; run typecheck/lint/build.

## Hard rules
- Legacy folder read-only: no edits, installs, migrations, seeds, dev server.
- Never output `.env` values or connection strings. No DB writes unless the owner explicitly asks (never production).
- UI/pages use only `@/lib/data`; providers are server-only; no `NEXT_PUBLIC_` DB secrets.
- Drafts never reach public pages. Sanitise HTML bodies before rendering.
- Keep public URLs or redirect them.
