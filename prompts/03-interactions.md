# Prompt — Phase 3: Signature Interactions

Context: `docs/03-motion-spec.md` is binding. Tasks P3-01 … P3-09.

Build the moments that make the portfolio memorable — **restrained and professional**:
1. **Projects pinned scroller v2 (P3-01/03):** desktop ≥1024px pinned horizontal scroll driven by vertical scroll; per-card parallax (image vs text),
   active card emphasis, `01/05` counter + progress line, robust on resize/orientation, no gap/overflow flash, compatible with Lenis anchors.
2. **Card interaction (P3-02):** fine-pointer tilt ±4° + soft spotlight; touch gets press feedback only.
3. **Mobile projects (P3-04):** stacked with in-view parallax; no horizontal hijack.
4. **Section transitions (P3-05):** tonal background shifts, hairline draw dividers, index counters tied to scroll.
5. **Touch (P3-06):** marquee drag with inertia, tuned hero touch spotlight.
6. **Footer wordmark (P3-07)** and **hide/fade/show pass (P3-08)** — at most one `ScrollFade` per section.
7. **Anchors (P3-09):** honour `#hash` on load with header offset.

Constraints: transform/opacity/clip-path only; reversible; reduced-motion fallbacks; 60fps at 4× CPU throttle (show a Performance trace summary).
Run checklist `03-interactions`; report with a short screen recording or screenshots per breakpoint.
