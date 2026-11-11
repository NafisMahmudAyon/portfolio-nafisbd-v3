# Prompt — Phase 1: Foundation & Hero

Context: follow `AGENTS.md`, `docs/02-design-guide.md`, `docs/03-motion-spec.md`. Tasks P1-02 … P1-06 in `tasks/TASKS.md`.

Do the following:
1. **Intro sequence (P1-02):** a ≤1.2s refined name lockup (mask-rise, hairline draw, accent dot), once per session via `sessionStorage`,
   skippable by click/scroll/Esc, disabled for reduced motion, must not delay LCP or hide content if JS fails.
2. **Hero polish (P1-03):** tune type scale and spacing for 390/768/1440/1920. Upgrade the pointer spotlight with `gsap.quickTo`
   or Motion springs; ensure touch drag works via pointer events. Pause the scroll-cue loop when offscreen.
   Do not add copy that is not on the live site.
3. **Header (P1-04):** hide on scroll down / show on scroll up (never hide while menu open), accurate active state,
   Esc closes menu, focus trap + restore, safe-area insets, 44px targets.
4. **Assets (P1-05):** run `npm run assets`, move to `/public/images`, update `content.ts`, remove `remotePatterns`, add blur placeholders.
5. **Refresh (P1-06):** call `ScrollTrigger.refresh()` after fonts and images are ready; debounce resize.

Deliver: working code, screenshots at 4 viewports, checklist `01-foundation` ticked, short report.
