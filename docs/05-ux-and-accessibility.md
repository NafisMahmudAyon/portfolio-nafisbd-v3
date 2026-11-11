# 05 — UX & Accessibility

## UX principles
- **Orientation**: section index (01–05), sticky header with active state, top progress bar.
- **Control**: user can always skip: skip link, nav, resume, contact reachable from the header at any point.
- **Predictability**: scroll never feels hijacked; pinned areas are one viewport of scroll per card at most.
- **Feedback**: every interactive element has hover (fine pointer), focus, and pressed states.
- **Progressive disclosure**: project cards show 3–4 lines; full detail on `/projects/[slug]`.

## Mobile specifics
- Thumb zone: primary actions (menu button top-right, CTAs bottom of hero) reachable one-handed.
- Menu: full-screen overlay, large tap targets (≥ 56px rows), scroll locked, Esc/close restores focus (P2-03).
- Safe areas: use `env(safe-area-inset-*)` for fixed elements (P2-05).
- No horizontal scroll on the page (`overflow-x: clip` on body).
- Test on iOS Safari (dynamic toolbar) and Chrome Android.

## Touch interaction ideas (implement tastefully)
- Hero spotlight follows touch via pointer events (done).
- Skills marquee: drag-to-nudge with inertia (P3-06).
- Projects (mobile): optional horizontal snap carousel inside the vertical flow only if it does not conflict with page scroll — otherwise keep stacked.

## Accessibility (WCAG 2.2 AA)
- Landmarks: `header`, `nav[aria-label]`, `main#main`, `footer`. One `h1`. Logical heading order.
- Skip link present. Focus visible (accent ring). Focus trap + return in mobile menu.
- Decorative motion marked `aria-hidden`; marquee has an accessible list equivalent (done in Skills).
- Split-text headings keep a full accessible label (Hero `aria-label`, Contact `sr-only`).
- Contrast: body text ≥ 4.5:1, large text ≥ 3:1. `faint` token never used for essential text.
- Target size ≥ 24×24 CSS px (we aim 44).
- Reduced motion honoured (see motion spec). Provide no auto-playing content > 5s without pause.
- Links that open new tabs: `rel="noopener noreferrer"` and indication in label.
- Forms (if added): labels, errors with `aria-live`, no placeholder-only labels.
- Test: keyboard-only run, VoiceOver/NVDA smoke test, axe DevTools, Lighthouse.
