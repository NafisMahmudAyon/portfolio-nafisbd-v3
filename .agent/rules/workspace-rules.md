# Workspace Rules (always on)

1. Read `AGENTS.md` before any change.
2. Content only from `src/data/content.ts`; never invent copy, metrics, clients or testimonials.
3. GSAP only via `@/lib/gsap`; animations inside `useGSAP({ scope })` + `gsap.matchMedia()`.
4. Animate transform/opacity/clip-path only. Honour `prefers-reduced-motion`.
5. Mobile-first at 390px; no hover-only information; no custom cursor on touch; 44px targets.
6. Run `npm run typecheck && npm run lint && npm run build` before declaring a task done.
7. Record deviations in `docs/DECISIONS.md`. Tick `tasks/TASKS.md` and `checklists/`.
8. Tone: calm, editorial, professional. Remove effects that don't earn their place.
