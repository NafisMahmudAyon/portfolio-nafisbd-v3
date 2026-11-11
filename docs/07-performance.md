# 07 — Performance Budget

## Targets (mobile, mid-range Android, 4G)
LCP < 2.0s · CLS < 0.02 · INP < 150ms · TBT < 200ms · Lighthouse Perf ≥ 90.
JS per route (gz): < 180 KB first load. Fonts: ≤ 2 families, `display: swap` (Geist via `geist` package is self-hosted).

## Rules
- Hero text must paint without waiting for animation libraries (it does: server-rendered markup, masked rise is cosmetic) — verify LCP element.
- Images: `next/image`, correct `sizes`, AVIF/WebP, local files, explicit aspect ratios. `priority` only for the above-the-fold image.
- Animate transform/opacity/clip-path only. Avoid animating `box-shadow`, `filter: blur` on large areas, `width/height/top/left`.
- Limit `will-change` to animating nodes.
- Dynamically import heavy, below-the-fold client sections if bundle exceeds budget (`next/dynamic`).
- Pause offscreen infinite animations (the hero scroll cue can pause with `useInView`).
- Pin spacers cause layout work: test `ScrollTrigger.refresh()` cost; debounce on resize.
- Profile with Chrome Performance (4× CPU throttle) during scroll through Projects and Skills.
- Run `next build` and check route sizes; analyse with `@next/bundle-analyzer` if over budget.

## Measuring
Lighthouse CI (mobile + desktop), WebPageTest on Moto G Power profile, Chrome DevTools Performance + Layers, Web Vitals in dev overlay.
