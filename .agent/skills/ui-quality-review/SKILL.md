---
name: ui-quality-review
description: Critically review the portfolio's UI/UX like a principal designer + staff engineer — hierarchy, type, spacing, contrast, responsive and touch behaviour, motion taste, accessibility, performance. Use after each phase and before release.
---

# UI Quality Review

## Procedure
1. Run `npm run dev`. Capture screenshots at 390×844, 768×1024, 1440×900, 1920×1080 (use Playwright).
2. Scroll each viewport slowly and quickly; also jump via nav; resize mid-scroll.
3. Score each area 1–5 and list concrete fixes (file + change).

## Rubric
- **Hierarchy**: one clear focal point per viewport? Eyebrow → heading → body relationships consistent?
- **Typography**: scale from tokens, ≤ 2 weights, no orphans/widows in headings, line length ≤ 65ch.
- **Spacing/grid**: 12-col alignment, rhythm tokens, no arbitrary gaps.
- **Colour**: accent ≤ one primary element per view; contrast AA.
- **Imagery**: consistent ratio/crop/radius; no layout shift.
- **Motion taste**: purposeful, restrained, reversible; nothing playful/childish; no competing animations in one viewport.
- **Mobile/touch**: no hover dependence, ≥ 44px targets, no horizontal scroll, safe areas, no pinned-horizontal under 1024.
- **Accessibility**: landmarks, focus, keyboard, reduced motion, SR labels for split text.
- **Performance**: LCP element, CLS, long tasks during scroll.
- **Template smell**: anything that looks like a stock "AI landing page" (gradient blobs, generic cards, centred everything) → redesign.

## Output
Ranked issue list (impact × effort), then implement top 5 and re-verify with screenshots.
