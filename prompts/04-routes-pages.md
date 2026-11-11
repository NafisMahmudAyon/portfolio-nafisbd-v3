# Prompt — Phases 4–5: Routes, Transitions & Secondary Pages

Tasks P4-01/02, P5-00 … P5-05. **Read `docs/09-inner-pages-spec.md` first — it is binding** (page layouts, shared components,
consistency rules, build order). Every page must use `<PageShell>` + `<PageHero>` and only existing tokens/components; after each page,
screenshot it beside Home at 390 and 1440 and fix anything that looks like a different site.

1. Page transition wrapper (Motion `AnimatePresence`, 600ms clip-path wipe), scroll restoration, shared header/footer, hash links from subpages → `/#id`.
2. `/blog`: the live blog is at https://nafisbd.com/blog — fetch it, list posts, and ask Nafis how to source content (MDX in repo recommended).
   Reading-width typography, code blocks, reading-progress bar.
3. `/projects` with tag filter; `/projects/[slug]` detail template (ComboBlocks first, others generated from `content.ts`).
4. `/privacy-policy` and `/terms`: copy verbatim from the live site.
5. Styled `not-found.tsx` / `error.tsx`.
Keep design language identical to the home page. Run checklist `02-sections` (routes part).
