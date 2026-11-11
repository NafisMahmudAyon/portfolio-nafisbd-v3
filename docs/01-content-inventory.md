# 01 — Content Inventory (from https://nafisbd.com, captured 2026-10-28)

All copy is already in `src/data/content.ts`. This file records structure, assets and decisions.

## Sitemap
| Route | Status in starter | Task |
|---|---|---|
| `/` (Home: #home #about #skills #projects #experience #contact) | Built (baseline) | P1–P4 |
| `/blog` | Placeholder | P5-01 |
| `/projects` (All projects) | Missing | P5-02 |
| `/projects/[slug]` (e.g. `/projects/comboblocks`) | Missing | P5-03 |
| `/privacy-policy`, `/terms` | Missing | P5-04 |

## Sections (in order)
1. **Hero** — "Hi, I'm" / Nafis Mahmud Ayon / tagline (4 years experience, UI/UX focus). Nav: Home, About, Skills, Projects, Blog, Experience + Resume (PDF).
2. **About** — portrait, name, social links (Facebook, LinkedIn, GitHub, WhatsApp), "Who am I?" + 3 paragraphs.
3. **Skills** — "The skills, tools and technologies / I am really good at". Groups: Front End (HTML, CSS, JS, TS, PHP, Tailwind, React, Next.js) · Back End (Node, Express, MySQL, PostgreSQL, MongoDB) · Others (Git, GitHub, Netlify, Vercel, VS Code, Figma).
4. **Projects** — "Things I've built so far": ComboBlocks, Real Estate Agency, Travel Bangladesh, Real Estate Landing Page, Airbnb Landing Page → "See More Projects".
5. **Experience** — React Developer, Plugin Developer, FrontEnd Web Developer (all PickPlugins, Rangpur, 2022–Present), Full Stack Web Developer (Freelancer/Fiverr, 2020–Present).
6. **Contact** — "Get in Touch / Interested in working together? Just drop a message / Contact Me". Email nafismahmudayon@gmail.com, phone +880 173 323 5762.
7. **Footer** — Tech Blog · Privacy · Terms · phone · email · socials.

## Assets (run `npm run assets`)
- Profile/OG: `https://nafisbd.com/nafis-mahmud-ayon.png` (1200×630 OG image; a separate portrait `profilePic` exists in the site bundle — request the original from Nafis for a proper 4:5 portrait).
- Project screenshots: real-estate.png, travel-bangladesh.png, real-estate-homez.png, airbnb-nafisbd.png
- ComboBlocks logo (remote, comboblocks.com) — render `contain`, not as screenshot.
- Resume PDF: `https://nafisbd.com/NafisMahmudAyon-01733235762.pdf`

## Metadata to preserve (SEO parity)
Title `Nafis Mahmud Ayon | Portfolio`, canonical, description, keywords, OG + Twitter (`@nafis_ayon_bd`), robots index/follow. Already in `src/app/layout.tsx`.

## Typos fixed during migration (log any more here)
- "napplications" → "applications"; "management.Integrate" / "testing and debugging.Collaborate" → proper sentence spacing.
- "my most recent experiences / quick summery" → "summary".
- "Plugin Developer" description verb tense left as on the live site ("Develop and maintain…").

## Open content questions for Nafis (do not invent answers)
1. Is "4 years" still accurate (freelance since 2020, PickPlugins since 2022)?
2. Is the Resume PDF current?
3. Is a proper portrait photo available (4:5, high-res)?
4. Should the contact CTA open email, WhatsApp, or a form? (Starter uses `mailto:`.)
5. Should the new `/projects` page list more than the five on the home page? **Answered by the legacy data** — projects/posts come from the
   previous project's database via the data layer (`docs/10-data-layer-and-legacy.md`); the five in `content.ts` are only the static fallback.
