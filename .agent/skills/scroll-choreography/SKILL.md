---
name: scroll-choreography
description: Build scroll-driven sections (pin, scrub, parallax, horizontal scroll, timelines) with GSAP ScrollTrigger + Lenis in Next.js, responsive via matchMedia and safe for reduced motion. Use for any task involving scroll-linked animation.
---

# Scroll Choreography

## When to use
Pinned sections, scrubbed timelines, parallax, horizontal-scroll-by-vertical, scroll-linked progress, section transitions.

## Setup facts for this repo
- Import only from `@/lib/gsap` (`gsap`, `ScrollTrigger`, `useGSAP`, `MQ`).
- Lenis is driven by `gsap.ticker` and calls `ScrollTrigger.update` on scroll (`SmoothScroll.tsx`).
- Programmatic scroll: `scrollToTarget("#id")` from `@/lib/lenis`.

## Recipe
```tsx
"use client";
import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";

export function Example() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(`${MQ.desktop} and ${MQ.motionOK}`, () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top top", end: "+=150%", pin: true, scrub: 1, invalidateOnRefresh: true },
      });
      tl.from("[data-a]", { y: 60, opacity: 0 }).to("[data-b]", { xPercent: -20 }, "<");
    });
    mm.add(`${MQ.mobile} and ${MQ.motionOK}`, () => { /* lighter, no pin */ });
    // reduced motion: add nothing → final state is the default CSS state
  }, { scope: root });
  return <section ref={root}>…</section>;
}
```

## Rules
1. Default CSS = final, readable state. GSAP animates *from* hidden/offset (`fromTo`, `from`), never relies on JS to reveal critical text.
2. One `matchMedia` branch per breakpoint/preference; never pin below 1024px.
3. Function-based values + `invalidateOnRefresh: true` for anything measured (`scrollWidth`, heights).
4. Use `scrub: true` for parallax, `0.6–1` for smoothing text/progress. Use `toggleActions: "play none none reverse"` for discrete reversible reveals.
5. Pin spacing: avoid `overflow` ancestors that break pinning; use `anticipatePin: 1` on fast scrolls.
6. After fonts/images load, `ScrollTrigger.refresh()`.
7. Keep < ~12 triggers per section; prefer one timeline.
8. Verify: scroll up/down/fast, resize, rotate, anchor jump, back/forward, Chrome Performance at 4× CPU throttle.

## Anti-patterns
Animating width/height/top/left · nested pins · scroll-jacking longer than ~1 viewport per beat · hover-only reveals · leaving triggers un-reverted · `100vh` instead of `svh`.
