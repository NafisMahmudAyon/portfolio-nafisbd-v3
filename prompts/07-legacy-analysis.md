# Prompt — Legacy Project Analysis & Data Layer (run BEFORE Phase 5; ideally right after Phase 0)

The previous version of my portfolio is on this computer at:

`LEGACY_PATH = G:\React Projects\from-c-drive\portfolio-nafisbd`

It stores blog posts and projects in a database (or similar). The new site must **reuse that schema and data**. Follow
`docs/10-data-layer-and-legacy.md` strictly. The legacy folder is **READ-ONLY**.

## Safety (non-negotiable)
- Do not modify anything inside LEGACY_PATH. Do not run its dev server, installs, migrations or seeds.
- Never print or copy values from `.env*` files or connection strings. Names only.
- No write operations on any database. If you need to test a connection, do a read-only query (count/find) and only with my approval.

## Do
1. Run `npm run legacy:inspect -- "<LEGACY_PATH>"` → read the generated `docs/legacy-analysis.md`.
2. **Read the real source files** it points to: every schema/model file, the API routes/server actions for posts and projects, the
   public blog/project pages, and the admin/dashboard forms (they reveal required fields, validation, slug rules, draft/publish logic, image upload flow).
3. Write a concise **findings summary** (≤ 25 lines) at the top of `docs/legacy-analysis.md`: stack, DB, collections/tables + fields, relations,
   how posts/projects are created/edited, content format of blog body, image storage, public URLs, auth/admin, anything unusual.
4. Fill the **Field mapping** tables in `docs/10-data-layer-and-legacy.md` §4 using the real field names. Flag every field you could not map.
5. Propose the **data-source decision** (docs/10 §3) with reasons, and add it to `docs/DECISIONS.md`. Ask me only the questions that block you
   (e.g. "Is production DB reachable? Should the old admin be ported?"). If I'm not available, take the default in docs/10 and say so.
6. Implement the provider in `src/lib/data/<source>.ts` (copy legacy schema definitions faithfully into `src/lib/data/legacy-models/` if using an ORM),
   register it in `src/lib/data/index.ts`, add env names to `.env.example`, and set `DATA_SOURCE` in `.env.local` (values stay local).
7. Extend `Project`/`Post` types only with real legacy fields. Update `src/data/content.ts` fallbacks only if needed.
8. Add the on-demand revalidation route (`app/api/revalidate/route.ts`, secret from `REVALIDATE_SECRET`) if the DB is the source of truth.
9. Verify: `npm run typecheck && npm run lint && npm run build`; Home shows real projects; `getPosts()` returns real published posts; counts match the legacy site;
   old URLs map correctly (redirects added where they don't).
10. Tick tasks P0-05 … P0-10 in `tasks/TASKS.md` and report: what the legacy schema is, the mapping, the decision, what's left.

## Output format
Findings summary · mapping tables · decision · files changed · verification results (counts, sample slugs) · open questions.
