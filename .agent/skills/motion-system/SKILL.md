---
name: motion-system
description: Implement UI motion with Motion (framer-motion, `motion/react`) — in-view reveals, springs, gestures, magnetic/cursor effects, AnimatePresence menus and route transitions — consistent with this project's tokens and the GSAP/Motion split.
---

# Motion System (Motion / Framer Motion)

## Ownership split
| Motion owns | GSAP owns |
|---|---|
| `whileInView` reveals, hover/tap/drag, springs, `AnimatePresence`, layout animations, `useScroll`+`useTransform` for simple linked values | Pinning, long scrubbed timelines, horizontal scroll, marquee-with-scroll, multi-step sequences |
Never animate the same property on the same element with both.

## Tokens
- Ease out: `[0.16, 1, 0.3, 1]` · Ease in-out: `[0.76, 0, 0.24, 1]`
- Reveal 0.8–1.1s · micro 0.15–0.25s · transition 0.6–0.8s · stagger 0.06–0.12s
- Springs: pointer-follow `{ stiffness: 220–520, damping: 16–38, mass: 0.25–0.35 }`

## Building blocks already in repo
`Reveal` (in-view), `ScrollFade` (reversible fade in/hold/out), `Magnetic` (mouse only), `Cursor`, `ScrollProgress`; `Providers` sets `MotionConfig reducedMotion="user"`.

## Patterns
- Masked line reveal: wrap in `.mask` and animate inner `y: "110%" → 0`.
- Menu/page wipe: `clipPath: inset(0 0 100% 0) → inset(0 0 0% 0)` inside `AnimatePresence`.
- Pointer effects: `useMotionValue` + `useSpring`; ignore `pointerType === "touch"`; gate by `(hover:hover) and (pointer:fine)`.
- Keep `initial` states SSR-safe: content must remain readable if hydration is delayed (avoid hiding above-the-fold text > 1s).

## Checklist per animation
Purpose clear? Reversible? Reduced-motion safe? Touch equivalent? Only transform/opacity/clip-path? 60fps on throttled CPU?
