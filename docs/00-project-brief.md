# 00 — Project Brief

## Goal
Rebuild the UI/UX of https://nafisbd.com as an immersive, scroll-driven portfolio that signals *experienced engineer with a
designer's eye*. Same content, dramatically better experience on mobile and desktop.

## Audience
- Hiring managers / tech leads (skim in 60s, want proof of craft)
- Agencies and clients (want to see polish, speed, reliability)
- Peers / open-source community

## What the site must communicate (in order)
1. Who: Nafis Mahmud Ayon, Frontend Web Developer, 4 years experience.
2. Taste: restraint, typography, motion with purpose.
3. Proof: real projects (ComboBlocks, real-estate, travel, Airbnb-style landing) with live links.
4. Trajectory: PickPlugins (React Developer → Plugin Developer → Frontend), freelance since 2020.
5. Action: contact / resume in ≤ 2 interactions from anywhere.

## Experience pillars
- **Immersive**: scroll is the primary interface; sections feel choreographed, not stacked.
- **Interactive**: pointer (mouse) and touch both change things: spotlight, magnetic buttons, cursor, drag/swipe where useful.
- **Restrained**: a dark, editorial look with one accent colour; motion is eased, short, purposeful.
- **Fast & accessible**: motion never blocks reading; reduced-motion users get a clean static equivalent.

## Anti-goals
- No parallax overload, no spinning 3D logos, no neon gradients, no emoji, no "wow" for its own sake.
- No scroll-jacking that traps users: always escapable, never slower than ~1 viewport of scroll per beat.
- No hover-only content. No cursor effects on touch.
- No new copy, fake stats, or fake testimonials.

## Scope
**In:** Home single-page (Hero, About, Skills, Projects, Experience, Contact, Footer), nav, mobile menu, route stubs/ports for
`/blog`, `/projects`, `/projects/[slug]`, `/privacy-policy`, `/terms`, SEO parity, deploy.
**Out (for now):** CMS, auth, comments, analytics beyond privacy-friendly basics.

## Success criteria
- Lighthouse mobile: Perf ≥ 90, A11y ≥ 95, Best Practices ≥ 95, SEO 100.
- Smooth 60fps scroll on a mid-range Android; no jank during pinned sections.
- Every item in `checklists/05-release-gate.md` passes.

## Source of truth for content
`src/data/content.ts` (migrated from the live site). See `docs/01-content-inventory.md`.
