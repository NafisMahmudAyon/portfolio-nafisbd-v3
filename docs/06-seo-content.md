# 06 — SEO & Metadata

Preserve parity with the live site; improve structure.

- Title: `Nafis Mahmud Ayon | Portfolio`; canonical `https://nafisbd.com`.
- Description, keywords, OG (1200×630), Twitter `@nafis_ayon_bd` — in `src/app/layout.tsx`.
- JSON-LD `Person` in layout. Add `WebSite` and per-project `CreativeWork` on project pages (P6-02).
- Add `src/app/sitemap.ts`, `src/app/robots.ts`, `manifest.ts`, favicon set (P6-01).
- Per-route `metadata` / `generateMetadata` for blog and project pages.
- Keep existing URLs working: `/blog`, `/projects`, `/projects/comboblocks`, `/privacy-policy`, `/terms`.
  If any URL changes, add redirects in `next.config.ts`.
- Headings: one `h1` (Hero). Section `h2`s are real text (not images).
- Use descriptive alt text on project images; decorative → `alt=""`.
- Verify with Rich Results Test and Search Console after deploy.
