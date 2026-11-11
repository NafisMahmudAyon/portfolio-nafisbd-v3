# 10 — Data Layer & Legacy Project Migration

The previous portfolio lives on Nafis's PC. Its blog posts and projects come from a database (or other source) with an existing schema.
**The new site must reuse that schema/data — not invent a new one.** This doc defines how.

## 1. How data flows in the new site

```
Legacy DB / files / CMS ──▶ Provider (src/lib/data/<source>.ts) ──▶ Repository API (src/lib/data/index.ts)
                                 maps legacy fields → canonical Project / Post            │
                                                                                          ▼
                              Server components (page.tsx, /projects, /blog, /blog/[slug]) ──props──▶ Client UI (GSAP/Motion)
```
- **UI never touches the DB.** Client components receive plain props. Only providers import `mongoose`/`prisma`/SQL drivers.
- **Canonical types** are in `src/lib/data/types.ts` (`Project`, `Post`, `ContentRepository`). The legacy schema is mapped *into* them.
- **Source switch:** `DATA_SOURCE` env var (`static` default → `mongodb` / `sql` / `cms` once a provider exists).
- **Rendering:** server components + ISR (`export const revalidate = 3600`). Blog/project pages use `generateStaticParams` + `revalidate`;
  new posts appear within the revalidate window, or instantly via an on-demand revalidation route (P0-09).
- **Drafts never leak:** providers return only `published: true` records to public pages.
- **Home** shows the first 5 projects (`getProjects().slice(0,5)`); `/projects` shows all.
- **Fallback:** if the DB is unreachable at build/runtime, providers should throw a clear error in dev and fall back to cached/static data in production (decide in P0-08 and log in `DECISIONS.md`).

## 2. Step-by-step: analyse the previous project (do this FIRST)

1. Put the path of the old project folder in `.env.local`: `LEGACY_PATH="C:\Users\you\projects\old-portfolio"` (or pass it as an argument).
2. Run: `npm run legacy:inspect -- "<path>"` → creates `docs/legacy-analysis.md` (stack, DB/ORM, **schema file contents**, API routes, env var *names*,
   blog/project files, admin/auth/uploads, folder tree). It is read-only and redacts secrets.
3. The agent then reads **the actual legacy source files** the report points to (models, API handlers, the blog/project pages and admin forms)
   — the report is a map, not a substitute for reading the code.
4. The agent fills the **Field mapping** (section 4) and records the **decision** (section 3).
5. Implement the provider, switch `DATA_SOURCE`, verify against real data (task list P0-05 … P0-10).

Use `prompts/07-legacy-analysis.md` to drive this in Antigravity.

## 3. Decision: where should data live? (agent proposes, Nafis confirms — log in `DECISIONS.md`)

| Legacy situation | Recommended approach |
|---|---|
| **Owner still adds posts/projects via an admin/dashboard in the old app** | Keep the **same database as source of truth**. New site reads it through a provider (read-only DB user). Decide separately whether to port the admin UI (large scope) or keep the old admin running against the same DB. |
| **DB exists but content rarely changes** | Export once to **MDX/JSON files in the repo** (`content/blog/*.mdx`, `content/projects.json`) → static provider. Zero runtime DB, fastest, free hosting. Keep a one-off `scripts/export-legacy.mjs`. |
| **Data is hard-coded / JSON / MDX already** | Copy files as-is; write a static provider. |
| **Headless CMS (Sanity, Contentful, Strapi…)** | CMS provider using the same project/dataset; map fields in the provider. |
| **WordPress** | WP REST/GraphQL provider, or export to MDX. |
Default if unclear: **keep the legacy DB as source of truth, read-only**, because it preserves the existing schema and any admin workflow.

## 4. Field mapping (fill after analysis — never guess)

### Project (Source: `public/project-data.json` — 10 records, IDs 2–11; no MongoDB collection)
| Canonical (`Project`) | Legacy field/collection (`project-data.json`) | Transform / notes |
|---|---|---|
| `slug` | `slug` (`string`) | URL-safe unique slug (`blog-x-ui`, `aspect-ui`, `comboblocks`, `aspect-accordions`, `accordion-editor`, `envobyte-digital-services`, `real-estate-agency`, `travel-bangladesh`, `real-estate-landing-page`, `airbnb-landing-page`). Ordered so the 5 Home featured projects (`indices [2, 6, 7, 8, 9]`) appear first for `getProjects().slice(0, 5)`. |
| `title` | `title` (`string`) | Direct 1:1 string. |
| `description` | `short_description` (`string`) | Plain text summary (~2–4 lines on cards). Strip leading zero-width space `\u200b` present on `travel-bangladesh`. |
| `tags` | `tags` (`string[]`) | Array of lowercase strings. Note: on the 5 Home featured projects, keep the curated 3-tag subset or full array consistently; `Project.tags` holds the full legacy `tags` array (cards slice as needed). |
| `image` | `project_images[0]` (`string`) | First entry in `project_images`. Local paths (`/real-estate.png`, `/travel-bangladesh.png`, `/real-estate-homez.png`, `/airbnb-nafisbd.png`, `/envobyte.png`, `/aspect-ui-logo.png`) are copied to `public/` (or resolved against `https://nafisbd.com`); remote hosts (`comboblocks.com`, `blog-x-ui.vercel.app`) added to `next.config.ts` `remotePatterns`. |
| `live` | `project_url` (`string`) | Live preview URL (fallback to `redirect_url`). |
| `detail` (optional) | `!redirect` (`boolean`) + `slug` | Set to `` `/projects/${slug}` `` when `redirect === false` (`blog-x-ui`, `aspect-ui`, `comboblocks`, `aspect-accordions`, `accordion-editor`), matching legacy card click behaviour (`project.redirect ? project.redirect_url : /projects/${project.slug}`). Detail route `/projects/[slug]` resolves all 10 slugs. |
| `fit` (optional) | Derived from `project_images[0]` / `slug` | `"contain"` for logo assets (`comboblocks`, `aspect-ui`, `aspect-accordions`, `accordion-editor` which use logo PNGs); `"cover"` (default) for full-page screenshots. |
| `role` (optional) | `role` (`string`) | `"Author"` \| `"Contributor"` \| `"Developer"`. |
| `year` (optional) | `date_started` / `date_complete` (`string \| null`) | Derive year range from `date_started` (e.g. `"2023 – 2024"` or `"2024"`). |
| `stack` (optional) | `tech_use` (`string[]`) | Array of technology names (e.g. `["WordPress", "PHP", "JavaScript", "React", "Gutenberg", "CSS"]`). |
| `gallery` (optional) | `project_images` (`string[]`) | Filter out broken placeholder paths that do not exist in legacy `public/` (`/portfolio-2.png`, `/portfolio-3.png`, `/portfolio-realestate-1.png`, `/portfolio-realestate-2.png`, `/portfolio-airbnb-1.png`, `/portfolio-airbnb-2.png`). Keep real screenshots (`blog-x-ui` has 2 valid screenshots). |
| `body` (optional) | `description` (`string[]`) | Multi-paragraph overview array. **Flagged quirk:** in legacy `project-data.json`, `aspect-ui` (`id: 3`) has `description` & `key_features` copy-pasted from "Advanced Image Carousel", and `real-estate-agency` / `travel-bangladesh` have `description` & `blog` copy-pasted from `envobyte-digital-services`. Mapped only when non-duplicate, or falls back to `[short_description]`. |
| `markdown` (optional) | `blog` (`string`) | Full Markdown project write-up (used by legacy `/projects/[slug]/page copy.tsx`). Omitted when duplicate Envobyte boilerplate on non-Envobyte projects. |
| `features` (optional) | `key_features` (`{ title: string; desc: string }[]`) | Key feature cards on `/projects/[slug]`. |
| `github` (optional) | `github_repo` (`string`) | GitHub repository URL (`undefined` when empty `""`). |
| `status` (optional) | `project_status` (`string`) | `"Completed"` \| `"In Progress"` \| `"Ongoing"`. |
| `projectType` (optional) | `project_type` (`string[]`) | Category badges (e.g. `["WordPress Development", "Gutenberg Blocks"]`). |
| `teamSize` (optional) | `team_size` (`number`) | Number of developers (`1` or `3`). |
| `challenges` / `lessons` (optional) | `challenges_faced`, `lessons_learned` (`string`) | Optional strings when non-empty. |
| _Unmapped / dropped_ | `id`, `created_at`, `updated_at`, `client_name`, `client_feedback`, `collaborators`, `project_videos`, `documentation_links`, `downloadable_resources`, `views_count`, `likes`, `comments`, `mode` | **Flagged:** `project_videos` and `downloadable_resources` are empty `[]` on all 10 records; `views_count`/`likes`/`comments` are `null` on all 10 records; `mode` (`"scroll"`) was for legacy `ScrollableImage` hover-scroll which is superseded by the new design guide. |

### Post (Source: MongoDB `blogposts` collection via Mongoose `models/BlogPost.ts`)
| Canonical (`Post`) | Legacy field (`IBlogPost`) | Transform / notes |
|---|---|---|
| `slug` | `slug` (`string`, unique, indexed) | Keep existing URLs (`/blog/<slug>`). Trimmed string. |
| `title` | `title` (`string`, required) | Trimmed string. |
| `excerpt` | `excerpt` (`string`, required) | Fallback to first 160 chars of stripped `content` if empty. |
| `content` + `contentFormat` | `content` (`string`, required) | Always `contentFormat: "markdown"` (legacy generates GFM via Gemini and renders with `react-markdown` + `remark-gfm` + `rehype-highlight`). |
| `coverImage` | `coverImage` (`string`, default `""`) | Convert empty string `""` to `undefined`. Hosted on Cloudflare R2 (`*.r2.dev` / `NEXT_PUBLIC_CLOUDFLARE_CDN_URL`) or `images.unsplash.com`. |
| `tags` | `tags` (`string[]`) | Array of trimmed strings; default `[]`. |
| `publishedAt` / `updatedAt` | `publishedAt` (`Date`), `updatedAt` (`Date`), `createdAt` (`Date`) | Convert `Date` / string to ISO 8601 string (`.toISOString()`); `publishedAt` falls back to `createdAt`. |
| `readingTime` | `readTime` (`string`, default `"5 min read"`) | Parse integer minutes from `readTime` (e.g. `parseInt(d.readTime, 10)`), falling back to `readingTimeFromText(d.content)`. |
| `published` | `isPublished` (`boolean`, default `true`, indexed) | `Boolean(d.isPublished)`. Provider queries `{ isPublished: true }` so drafts never leak. |
| `category` (optional) | `category` (`string`, default `"Tech Trends"`, indexed) | Used for category badge, filtering, and related posts (`AI & Machine Learning`, `TypeScript & JavaScript`, `Web Standards & HTML`, `Tutorials & How-To`, `Free Tools & Resources`). |
| `author` / `authorRole` / `authorImage` (optional) | `author`, `authorRole`, `authorImage` (`string`) | Defaults: `"Nafis Mahmud Ayon"`, `"Frontend & Fullstack Developer"`, `"/nafis-mahmud-ayon.png"`. |
| `views` / `likes` (optional) | `views` (`number`), `likes` (`number`) | Default `0`. Read-only in provider (no view-increment write on SSR/ISR). |
| `facebookPostUrl` (optional) | `facebookPostUrl` (`string`) | Optional external link to the corresponding Facebook Page post (`undefined` if empty `""`). |
| _Unmapped / internal_ | `_id`, `__v`, `facebookPostId`, `aiGenerated`, `aiModel` | **Flagged:** Internal DB/automation metadata; not needed by public UI (`_id` stripped for clean serialisation). |

## 5. Provider implementation guide

Create `src/lib/data/<source>.ts` exporting a `ContentRepository`, then register it in `src/lib/data/index.ts` and set `DATA_SOURCE`.

**MongoDB / Mongoose sketch** (adapt names to the legacy models — copy their schemas, do not redesign):
```ts
// src/lib/data/mongodb.ts  — server only
import mongoose from "mongoose";
import type { ContentRepository, Post, Project } from "./types";
import { readingTimeFromText } from "./types";

const uri = process.env.MONGODB_URI;               // set in .env.local, never committed
let conn: Promise<typeof mongoose> | null = null;  // cache across hot reloads / lambdas
const connect = () => (conn ??= mongoose.connect(uri!, { bufferCommands: false }));

// Reuse the LEGACY model definitions (copy the schema files verbatim into src/lib/data/legacy-models/)
// import { PostModel, ProjectModel } from "./legacy-models";

const toProject = (d: any): Project => ({ /* map per §4 */ } as Project);
const toPost = (d: any): Post => ({ /* map per §4 */ } as Post);

export const mongoRepository: ContentRepository = {
  async getProjects() { await connect(); return (await ProjectModel.find({ /* visible */ }).sort({ order: 1 }).lean()).map(toProject); },
  async getProject(slug) { await connect(); const d = await ProjectModel.findOne({ slug }).lean(); return d ? toProject(d) : null; },
  async getPosts() { await connect(); return (await PostModel.find({ published: true }).sort({ publishedAt: -1 }).lean()).map(toPost); },
  async getPost(slug) { await connect(); const d = await PostModel.findOne({ slug, published: true }).lean(); return d ? toPost(d) : null; },
};
```
(Install `mongoose` only if the legacy project used it. For Prisma/SQL/CMS use the equivalent client; same repository interface.)

Rules:
- `.lean()` + explicit mapping → plain serialisable objects (no ObjectId/Date instances passed to client components; convert to strings/ISO).
- Read-only access for the public site. Use a read-only DB user if possible.
- Never import providers into client components. Never expose the DB URI via `NEXT_PUBLIC_*`.
- Validate/normalise at the mapping boundary (missing tags → `[]`, missing image → undefined).
- Cache/ISR: do not query the DB per request on static pages; use `revalidate`.

## 6. Blog body rendering
- `markdown` → render with `react-markdown` + `remark-gfm` + `rehype-slug` + a code highlighter (`rehype-pretty-code` or `shiki`), styled with `.prose-site`.
- `html` (e.g. from Quill/TipTap) → **sanitise** (`sanitize-html` or `isomorphic-dompurify`) before `dangerouslySetInnerHTML`; restyle with `.prose-site`; rewrite image URLs if needed.
- `blocks` (Editor.js/Lexical JSON) → write a small block→React renderer.
Add only the packages the chosen format requires and note them in `DECISIONS.md`.

## 7. Images & uploads
- If legacy images are on Cloudinary/S3/other host → add the hostname to `next.config.ts` `images.remotePatterns` and keep the URLs.
- If images are in the legacy `public/` folder → copy needed files to `public/images/` (script, no manual picking) and rewrite paths in the mapper.
- If upload happens via an admin UI that stays in the old app, nothing changes for the new site.

## 8. SEO & URLs
- Keep every public URL (`/blog/<slug>`, `/projects/<slug>`). If the legacy slug scheme differs, add `redirects()` in `next.config.ts`.
- Port per-post SEO fields into `generateMetadata`. `sitemap.ts` must list all posts/projects from the repository.

## 9. Environment variables
Names come from `docs/legacy-analysis.md` §2. Put values **only** in `.env.local` (gitignored). `.env.example` lists names with empty values.
Core ones: `DATA_SOURCE`, `MONGODB_URI` (or `DATABASE_URL`), `REVALIDATE_SECRET`, plus image host/CMS keys if used.

## 10. Safety rules for agents (also in `AGENTS.md`)
1. The legacy folder is **read-only**. Never edit, run migrations, `npm install`, or start its dev server against production data.
2. Never print, copy, commit or paste `.env` values or connection strings into code, docs, prompts or logs.
3. Do not run write operations (insert/update/delete/drop/migrate/seed) against any database unless Nafis explicitly asks, and never against production.
4. Copy legacy schema definitions faithfully; do not "improve" field names or types without a mapping.
5. If the schema or data is unclear, ask in `docs/DECISIONS.md` / the chat — do not invent fields or fake posts.
