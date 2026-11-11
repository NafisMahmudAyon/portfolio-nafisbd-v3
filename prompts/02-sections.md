# Prompt — Phase 2: Core Sections Polish

Context: `AGENTS.md`, `docs/02-design-guide.md`, `docs/03-motion-spec.md`. Tasks P2-02 … P2-08.

For each section (About, Skills, Experience, Contact) and the cursor/menu:
- Raise the visual quality to a premium editorial standard: refine hierarchy, spacing, alignment to the 12-col grid, type scale, hover/focus/pressed states.
- Keep the baseline motion but improve craft: consistent easing/duration tokens, stagger rhythm, reversible scroll behaviour.
- **Cursor v2 (P2-02):** states for link / media / drag / text; `quickTo`; hidden on touch; reduced-motion safe.
- **Mobile menu (P2-03):** stagger, focus trap, scroll lock verified on iOS Safari, no scroll bleed.
- **About (P2-05):** use the real portrait (ask Nafis if missing; keep initials fallback), meta rail, social hover states.
- **Skills (P2-06):** hover glow, touch drag marquee with inertia, static layout for reduced motion.
- **Experience (P2-07):** sticky date rail on desktop, chips handle 360px.
- **Contact (P2-08):** tonal shift, copy-email with accessible toast, WhatsApp link (already in content).
No new content, no new libraries. Run the checklist `02-sections` and report with screenshots.
