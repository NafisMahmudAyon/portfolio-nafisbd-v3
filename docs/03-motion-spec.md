# 03 — Motion Spec

Motion explains structure and guides attention. If an animation does neither, delete it.

## Principles
1. **Purposeful**: each motion answers "what changed / where to look".
2. **Scroll is the timeline**: continuous things are *scrubbed* (GSAP `scrub`); discrete things are *triggered* (Motion `whileInView`).
3. **Reversible**: scrolling up undoes what scrolling down did (`toggleActions: "play none none reverse"` or scrub).
4. **Restrained**: translate ≤ 60px, scale 0.96–1.08, no rotation >3° outside deliberate moments.
5. **Never block reading**: text is readable at rest; animations never delay content > 1s.

## Tokens
| Name | Value | Use |
|---|---|---|
| `ease-out-expo` | `cubic-bezier(.16,1,.3,1)` | Entrances, reveals |
| `ease-in-out-quart` | `cubic-bezier(.76,0,.24,1)` | Menu, page transitions |
| `scrub: true / 0.6–1` | — | Parallax = `true`; text/progress = 0.6–1 for smoothing |
| Duration: micro | 150–250ms | Hover, press |
| Duration: reveal | 800–1100ms | In-view entrances |
| Duration: transition | 600–800ms | Menu, route |
| Stagger | 60–120ms | Lines/words/cards |

## Division of labour
| Need | Tool |
|---|---|
| Scrubbed / pinned / sequenced scroll | GSAP + ScrollTrigger |
| In-view reveal, hover, tap, drag, spring, AnimatePresence, layout | Motion (`motion/react`) |
| Smooth wheel scroll | Lenis (driven by `gsap.ticker`) |
| Cursor / magnetic / spotlight | Motion values + springs |

## Per-section choreography (baseline = built; **bold** = polish tasks)
| Section | Scroll behaviour | Pointer / touch |
|---|---|---|
| Intro | **Preloader/intro (≤1.2s, skippable, once per session)**, name lines mask-rise | — |
| Hero | Content drifts up/fades while grid bg lags (parallax) as you leave; scroll cue fades | Pointer-follow spotlight (mouse + touch drag); magnetic CTAs (mouse) |
| About | Lead paragraph scrubs word-by-word; portrait clip-path expands + inner parallax; portrait sticky on desktop | Social links hover |
| Skills | Two marquee rows drift in opposite directions with scroll; chip groups stagger in | **Chip hover glow; drag-to-nudge marquee on touch** |
| Projects | **Desktop:** pinned, vertical scroll → horizontal translation, progress line. **Mobile:** vertical stack, cards rise | Cursor label "Visit"; image scale on hover; **tilt on fine pointer (±4°)** |
| Experience | Spine draws with scroll; each node lights on entry; rows reveal | Link hover |
| Contact | Headline words mask-rise; **section background tonal shift** | Magnetic round CTA; cursor "Send" |
| Footer | **Large wordmark parallax reveal at page end** | — |
| Global | Top progress bar; header blur/border after 80px; active nav via ScrollTrigger | Cursor grows on interactive |

## "Hide / fade / show" content pattern
Use `ScrollFade` (Motion `useScroll`+`useTransform`) for blocks that should fade in → hold → fade out while scrolling.
Use sparingly (≤ 1 per section) so the page never feels empty.

## Page transitions (P4)
Route changes use a 600ms clip-path wipe with `AnimatePresence`; content below the fold is never hidden during wipe.
Preserve scroll position on back navigation.

## Reduced motion (mandatory)
- `MotionConfig reducedMotion="user"` is set globally.
- GSAP code lives inside `mm.add(MQ.motionOK, …)`. Under reduce: no pin, no scrub, no marquee drift, no parallax; show final state.
- Lenis is disabled; native scroll used.
- Opacity fades ≤ 200ms are acceptable; nothing else moves.

## Mobile/touch rules
- No pinned horizontal scroll under 1024px. No custom cursor. No `mousemove` dependence.
- Keep native momentum scrolling (Lenis `syncTouch` is off).
- Avoid `position: fixed` + 100vh jumps: use `svh/dvh`.
- Limit simultaneous scrubbed tweens to what holds 60fps on a mid-range Android; profile with Chrome Performance.

## GSAP implementation rules
- `useGSAP(() => { … }, { scope })` always; contexts auto-revert on unmount.
- Wrap in `gsap.matchMedia()`; one `mm.add` per breakpoint/preference.
- Use `invalidateOnRefresh: true` + function-based values for anything measured.
- Call `ScrollTrigger.refresh()` after fonts/images settle (task P1-06).
- Never animate with both GSAP and CSS transitions on the same property.
- Prefer `gsap.set` for state, `gsap.quickTo` for pointer-follow.

## Performance rules
- `will-change` only on elements that are animating (class `will-motion`), never page-wide.
- Don't scrub large `filter: blur()`; use opacity layers instead.
- Images in animated containers need explicit sizes to avoid CLS.
- Keep each section's trigger count < ~12; prefer one timeline to many tweens.
