# 02 — Design Guide

Direction: **"Editorial dark, engineered precision."** Large confident type, generous space, hairline structure,
one acid-lime accent used sparingly (≈ 3–5% of pixels). Think architecture studio meets developer tooling.

Tokens live in `src/styles/globals.css` (`@theme`). Do not hard-code colours or sizes in components.

## Colour
| Token | Value | Use |
|---|---|---|
| `bg` | `#0a0a0b` | Page |
| `surface` | `#101012` | Panels |
| `elevated` | `#17171a` | Cards, image wells |
| `line` | `#26262b` | Hairlines, borders |
| `fg` | `#f2f2ee` | Primary text (warm off-white) |
| `muted` | `#9b9ba4` | Body secondary (≥ 7:1 on bg — verify) |
| `faint` | `#5e5e68` | Decorative only, never for essential text |
| `accent` | `#c6f432` | Active state, key CTA, progress, one highlight per view |

Rules: accent never covers more than one primary element per viewport; text on accent is `accent-ink`.
A light theme is **out of scope** unless a task adds it (then via tokens only).

## Typography
- Sans: Geist (variable). Mono: Geist Mono for eyebrows, indexes, tags, periods.
- Display `clamp(3rem, 11vw, 10.5rem)`, tracking −0.05em, leading 0.92 (Hero only).
- H2 `clamp(2rem, 5.2vw, 4.5rem)`, tracking −0.035em, leading 1.02.
- Lead `clamp(1.25rem, 2.4vw, 2rem)`. Body 16–18px, leading 1.6–1.7, max 65ch.
- Eyebrow: mono 12px, uppercase, +0.14em.
- Never more than 2 weights per view (400/500). No italics for emphasis; no all-caps beyond eyebrows.
- Use `text-balance` on headings, `text-pretty` on paragraphs.

## Layout & spacing
- 12-column grid, container `max-w-[88rem]`, gutter `clamp(1.25rem, 4vw, 3.5rem)`.
- Section vertical rhythm `clamp(6rem, 14vw, 12rem)`.
- Spacing scale (px): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192. Break rhythm only deliberately.
- Asymmetry over centring: left-aligned headings, offset columns, sticky side panels on desktop.
- Section index `01–05` + hairline + eyebrow on every section for orientation.

## Components
- **Buttons**: pill. Primary = accent fill; secondary = 1px line border → border brightens on hover. Min 44px tall.
- **Cards**: image well (16:10, 16px radius, 1px line), title, 3–4 lines of copy, mono hashtags, "Live Preview ↗".
- **Chips**: 1px line, pill, 13–14px text; hover brightens border.
- **Links**: underline offset 8px, decoration colour `line` → `accent` on hover.
- **Focus**: 2px accent outline, 3px offset. Always visible.
- Radius scale: 999 (pills), 24, 16, 8. Nothing else.

## Imagery
- Project screenshots: crop to top of page (`object-top`), consistent 16:10, subtle bottom gradient.
- Portrait: 4:5, 24px radius, clip-path reveal. Needs a real high-res photo (see content inventory Q3).
- No stock photos, no illustrations, no emoji.

## Responsive behaviour
| Breakpoint | Behaviour |
|---|---|
| < 640 | Single column, 20px gutters, display type ≈ 48–56px, full-screen menu, projects stack vertically, no pinned scroll |
| 640–1023 | Same as mobile with wider cards, 2-col chips |
| ≥ 1024 | Inline nav, pinned horizontal Projects, sticky portrait, custom cursor (fine pointer only) |
| ≥ 1920 | Cap container at 88rem, scale display type only |

## Touch & pointer
- Hover-only styles wrapped in `@media (hover: hover)` where they carry meaning.
- Every pointer effect has a touch equivalent or is cosmetic only (spotlight follows touch via pointer events).
- Press feedback: `active:scale-95` on all buttons.

## Voice of the UI
Short labels, sentence case, no exclamation marks. Microcopy is neutral and confident ("View projects", "Contact me").
