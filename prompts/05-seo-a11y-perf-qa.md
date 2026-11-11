# Prompt — Phases 6–7: SEO, Accessibility, Performance, QA, Launch

1. SEO: `sitemap.ts`, `robots.ts`, `manifest.ts`, favicons, per-route metadata, enriched JSON-LD; keep all existing URLs or add redirects.
2. Accessibility: run axe + keyboard + screen-reader smoke tests; fix everything critical/serious. Verify focus management in the menu.
3. Performance: Lighthouse mobile ≥ 90; LCP < 2.0s, CLS < 0.02, INP < 150ms; first-load JS < 180KB gz. Lazy-load below-fold if needed.
4. Reduced motion: complete pass — nothing pinned/scrubbed/drifting, all content visible.
5. QA matrix from `docs/08-qa-and-deploy.md`; screenshots to `docs/qa/`.
6. Run `checklists/04-a11y-perf.md` and `checklists/05-release-gate.md`. Report every unchecked item with a plan.
7. Prepare deploy notes for Vercel + `nafisbd.com` cut-over and rollback.
