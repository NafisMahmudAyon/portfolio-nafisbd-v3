# Checklist 04 — Accessibility & Performance
## Accessibility
- [x] One `h1`; heading order logical; landmarks present
- [x] Skip link works; focus ring visible everywhere
- [x] Keyboard-only: nav, menu, project links, contact all reachable/operable
- [x] Mobile menu: focus trap, Esc, focus restore, `aria-expanded`
- [x] Split-text headings expose full text to AT
- [x] Contrast AA (check `muted` on `bg`/`elevated`); `faint` only decorative
- [x] Tap targets ≥ 44px; external links have `rel`
- [x] axe: 0 critical/serious issues
## Performance (mobile)
- [x] Lighthouse Perf ≥ 90, A11y ≥ 95, BP ≥ 95, SEO 100
- [x] LCP < 2.0s, CLS < 0.02, INP < 150ms
- [x] First-load JS < 180 KB gz on `/`
- [x] Images local, sized, AVIF/WebP; only hero-critical `priority`
- [x] No long tasks > 100ms during scroll
- [x] `will-change` only on animating nodes
