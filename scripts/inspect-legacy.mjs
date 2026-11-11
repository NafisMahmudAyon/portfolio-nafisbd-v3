#!/usr/bin/env node
/**
 * Read-only analyzer for the PREVIOUS portfolio project.
 *
 *   npm run legacy:inspect -- "C:\path\to\old-portfolio"
 *   npm run legacy:inspect -- ../old-portfolio
 *   (or set LEGACY_PATH in .env.local and run with no argument)
 *
 * Writes docs/legacy-analysis.md describing: stack, database + ORM, schema/model
 * files (contents), API routes, env var NAMES, blog/project-related files,
 * auth/admin/upload signals, seed data.
 *
 * SAFETY
 *  - Never modifies the legacy folder.
 *  - Never prints .env VALUES — names only.
 *  - Redacts DB connection URIs and long key/secret-looking literals in any file excerpt.
 */
import { readdir, readFile, stat, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));

// LEGACY_PATH may live in .env.local (plain `node` does not load it) — read just that one key.
async function legacyPathFromEnvFile() {
  try {
    const t = await readFile(path.resolve(".env.local"), "utf8");
    const m = t.match(/^\s*LEGACY_PATH\s*=\s*(?:"([^"\n]+)"|'([^'\n]+)'|([^\s#]+))/m);
    return m ? (m[1] ?? m[2] ?? m[3]) : "";
  } catch { return ""; }
}
const legacyInput = args[0] || process.env.LEGACY_PATH || (await legacyPathFromEnvFile());
const legacyRoot = path.resolve(legacyInput);
const outFile = path.resolve("docs/legacy-analysis.md");

if (!legacyInput) {
  console.error('Usage: npm run legacy:inspect -- "<path to previous portfolio project>"');
  process.exit(1);
}

const IGNORE = new Set([
  "node_modules", ".next", ".git", "dist", "build", ".vercel", "coverage",
  ".turbo", "out", ".cache", ".idea", ".vscode", ".svn",
]);
const TEXT_EXT = new Set([".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".prisma", ".sql", ".json", ".md", ".mdx", ".yml", ".yaml"]);
const MAX_FILES = 30000;
const MAX_READ = 200 * 1024;

const redact = (s) =>
  s
    .replace(/\b(mongodb(?:\+srv)?|postgres(?:ql)?|mysql|redis|amqp):\/\/[^\s'"`)]+/gi, "<redacted-connection-uri>")
    .replace(/((?:secret|token|password|passwd|api[_-]?key|private[_-]?key)['"]?\s*[:=]\s*)['"][^'"\n]{8,}['"]/gi, '$1"<redacted>"')
    .replace(/\b(sk|pk|rk)_(live|test)_[A-Za-z0-9]{10,}/g, "<redacted-key>")
    .replace(/\bAIza[0-9A-Za-z_-]{30,}/g, "<redacted-key>");

async function walk(dir, rel = "", out = []) {
  if (out.length > MAX_FILES) return out;
  let entries;
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (IGNORE.has(e.name)) continue;
    const abs = path.join(dir, e.name);
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) await walk(abs, r, out);
    else if (e.isFile()) out.push({ rel: r, abs });
  }
  return out;
}

async function readText(abs) {
  try {
    const s = await stat(abs);
    if (s.size > MAX_READ) return null;
    return await readFile(abs, "utf8");
  } catch { return null; }
}

const fence = (lang, body) => "```" + lang + "\n" + body.trimEnd() + "\n```";
const head = (txt, n) => txt.split(/\r?\n/).slice(0, n).join("\n");

// ── Scan ────────────────────────────────────────────────────────────────
try { await stat(legacyRoot); } catch {
  console.error(`Path not found: ${legacyRoot}`);
  process.exit(1);
}

const files = await walk(legacyRoot);
const rels = files.map((f) => f.rel);
const has = (re) => rels.filter((r) => re.test(r));

// package.json (root and one level down for monorepos / separate server)
const pkgFiles = files.filter((f) => /(^|\/)package\.json$/.test(f.rel) && f.rel.split("/").length <= 3);
const packages = [];
for (const f of pkgFiles) {
  const t = await readText(f.abs);
  if (!t) continue;
  try { packages.push({ rel: f.rel, json: JSON.parse(t) }); } catch { /* ignore */ }
}
const allDeps = new Set();
for (const p of packages) {
  Object.keys({ ...p.json.dependencies, ...p.json.devDependencies }).forEach((d) => allDeps.add(d));
}
const signals = {
  "Framework": ["next", "react", "vite", "express", "fastify", "koa", "nestjs", "@nestjs/core", "astro", "remix", "@remix-run/react", "nuxt", "gatsby"],
  "Database / ORM": ["mongoose", "mongodb", "prisma", "@prisma/client", "drizzle-orm", "sequelize", "typeorm", "mysql2", "pg", "postgres", "better-sqlite3", "sqlite3", "knex", "@supabase/supabase-js", "firebase", "firebase-admin", "@planetscale/database", "@neondatabase/serverless", "@vercel/postgres", "@vercel/kv", "redis"],
  "CMS / content": ["sanity", "@sanity/client", "contentlayer", "next-contentlayer", "@next/mdx", "next-mdx-remote", "gray-matter", "contentful", "strapi", "@strapi/strapi", "tinacms", "keystatic", "@keystatic/core", "payload"],
  "Auth": ["next-auth", "@auth/core", "@clerk/nextjs", "jsonwebtoken", "bcrypt", "bcryptjs", "passport", "lucia", "better-auth", "iron-session"],
  "Uploads / media": ["cloudinary", "next-cloudinary", "uploadthing", "@aws-sdk/client-s3", "multer", "sharp", "imagekit"],
  "Editor / rich text": ["@tiptap/react", "react-quill", "quill", "@uiw/react-md-editor", "draft-js", "slate", "lexical", "@editorjs/editorjs", "novel", "react-markdown", "marked", "remark", "rehype-raw"],
  "Email / forms": ["nodemailer", "resend", "@sendgrid/mail", "emailjs-com", "@emailjs/browser", "react-hook-form", "zod"],
  "Styling / UI": ["tailwindcss", "styled-components", "@emotion/react", "sass", "framer-motion", "motion", "gsap", "@radix-ui/react-dialog"],
};
const detected = Object.entries(signals).map(([k, list]) => [k, list.filter((d) => allDeps.has(d))]).filter(([, v]) => v.length);

// Env var names only
const envFiles = files.filter((f) => /(^|\/)\.env(\..+)?$/.test(f.rel) || /\.env\.(example|sample|local|production)$/.test(f.rel));
const envNames = new Map();
for (const f of envFiles) {
  const t = await readText(f.abs);
  if (!t) continue;
  for (const line of t.split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/);
    if (m) {
      if (!envNames.has(m[1])) envNames.set(m[1], new Set());
      envNames.get(m[1]).add(f.rel);
    }
  }
}

// Schema / model candidates
const schemaByPath = has(/(^|\/)(models?|schemas?|entities|db|database|lib\/db|prisma|drizzle)\/.+\.(js|ts|mjs|cjs|prisma|sql)$/i)
  .concat(has(/\.(model|schema|entity)\.(js|ts)$/i), has(/schema\.prisma$/i), has(/(^|\/)drizzle\.config\.(ts|js)$/i));
const schemaCandidates = new Set(schemaByPath);
const contentRe = /(new\s+(?:mongoose\.)?Schema\s*\(|mongoose\.model\s*\(|model\(\s*['"`]|pgTable\(|mysqlTable\(|sqliteTable\(|sequelize\.define|@Entity\(|CREATE\s+TABLE|^model\s+\w+\s*\{|defineType\(|defineField\()/im;
for (const f of files) {
  if (schemaCandidates.size > 80) break;
  const ext = path.extname(f.rel).toLowerCase();
  if (![".js", ".ts", ".tsx", ".mjs", ".cjs", ".prisma", ".sql"].includes(ext)) continue;
  if (schemaCandidates.has(f.rel)) continue;
  const t = await readText(f.abs);
  if (t && contentRe.test(t)) schemaCandidates.add(f.rel);
}

// API routes
const apiRoutes = [];
for (const f of files) {
  const r = f.rel;
  const isApp = /(^|\/)app\/.*route\.(ts|js|tsx|jsx)$/.test(r);
  const isPages = /(^|\/)pages\/api\/.+\.(ts|js|tsx|jsx)$/.test(r);
  const isServer = /(^|\/)(server|backend|api|routes|controllers)\/.+\.(ts|js)$/.test(r) && !isApp && !isPages;
  if (!(isApp || isPages || isServer)) continue;
  const t = await readText(f.abs);
  const methods = new Set();
  if (t) {
    for (const m of t.matchAll(/export\s+(?:async\s+)?function\s+(GET|POST|PUT|PATCH|DELETE)\b/g)) methods.add(m[1]);
    for (const m of t.matchAll(/export\s+const\s+(GET|POST|PUT|PATCH|DELETE)\b/g)) methods.add(m[1]);
    for (const m of t.matchAll(/\b(?:router|app)\.(get|post|put|patch|delete)\s*\(\s*['"`]([^'"`]+)/g)) methods.add(`${m[1].toUpperCase()} ${m[2]}`);
    if (isPages && /req\.method/.test(t)) methods.add("(method switch)");
  }
  apiRoutes.push(`${r}${methods.size ? "  [" + [...methods].join(", ") + "]" : ""}`);
}

// Pages / routes
const pageRoutes = has(/(^|\/)(app|src\/app)\/.*page\.(tsx|jsx|ts|js)$/)
  .concat(has(/(^|\/)pages\/(?!api\/).+\.(tsx|jsx|ts|js)$/));

// Content-related files (blog/project) excluding api and schema (already listed)
const contentFiles = rels.filter((r) => /(blog|post|article|project|portfolio|work|case-?stud)/i.test(r) && !/\.(png|jpe?g|webp|svg|gif|ico|avif|woff2?|ttf)$/i.test(r)).slice(0, 120);

// Seed / data files
const seedFiles = rels.filter((r) => /(seed|fixtures?|(^|\/)data\/|(^|\/)content\/|(^|\/)posts\/|\.mdx?$)/i.test(r) && TEXT_EXT.has(path.extname(r).toLowerCase())).slice(0, 80);

const adminPaths = rels.filter((r) => /(^|\/)(admin|dashboard|cms)(\/|\.)/i.test(r)).slice(0, 40);
const uploadDirs = [...new Set(rels.filter((r) => /(^|\/)(public\/)?(uploads?|media|images)\//i.test(r)).map((r) => r.split("/").slice(0, -1).join("/")))].slice(0, 15);

// Tree (depth 3)
const treeLines = [...new Set(rels.map((r) => r.split("/").slice(0, 3).join("/")))].sort().slice(0, 250);

// ── Report ──────────────────────────────────────────────────────────────
const md = [];
md.push(`# Legacy Project Analysis`);
md.push(`_Generated by \`scripts/inspect-legacy.mjs\` on ${new Date().toISOString()}. Source folder (read-only): \`${legacyRoot}\`. ${files.length} files scanned._`);
md.push(`> **Secrets:** env VALUES are never read into this report; connection strings and key-like literals in excerpts are redacted. Do not paste real values here.\n`);

md.push(`## 1. Stack signals`);
if (packages.length) {
  for (const p of packages) md.push(`- \`${p.rel}\` → **${p.json.name ?? "(unnamed)"}** ${p.json.version ?? ""} · scripts: ${Object.keys(p.json.scripts ?? {}).join(", ") || "none"}`);
} else md.push(`- No package.json found (non-Node project? check PHP/WordPress files below).`);
md.push("");
for (const [k, v] of detected) md.push(`- **${k}:** ${v.join(", ")}`);
if (!detected.length) md.push(`- (no known framework/DB packages detected)`);
if (has(/(^|\/)wp-content\//).length || has(/(^|\/)wp-config\.php$/).length) md.push(`- **WordPress detected** (wp-content / wp-config.php) — data is likely in MySQL via WP tables/CPTs.`);

md.push(`\n## 2. Environment variable NAMES (values intentionally omitted)`);
if (envNames.size) for (const [k, v] of envNames) md.push(`- \`${k}\` — in ${[...v].join(", ")}`);
else md.push(`- No .env files found in the folder (they may be gitignored/absent). Ask the owner which variables the old site needed.`);

md.push(`\n## 3. Schema / model files (${schemaCandidates.size})`);
if (!schemaCandidates.size) md.push(`- None detected. Data may be static (JSON/MDX), in a CMS, or fetched from an external API — see sections 5–7.`);
for (const rel of [...schemaCandidates].sort()) {
  const f = files.find((x) => x.rel === rel);
  const t = f && (await readText(f.abs));
  md.push(`\n### \`${rel}\``);
  md.push(t ? fence(path.extname(rel).slice(1) || "text", redact(head(t, 160))) : "_(too large or unreadable — open manually)_");
}

md.push(`\n## 4. API routes / server handlers (${apiRoutes.length})`);
md.push(apiRoutes.length ? apiRoutes.sort().map((r) => `- ${r}`).join("\n") : "- none detected");

md.push(`\n## 5. Pages / routes (${pageRoutes.length})`);
md.push(pageRoutes.length ? pageRoutes.sort().map((r) => `- ${r}`).join("\n") : "- none detected");

md.push(`\n## 6. Blog / project related files`);
md.push(contentFiles.length ? contentFiles.map((r) => `- ${r}`).join("\n") : "- none detected");

md.push(`\n## 7. Seed / static data / markdown files`);
md.push(seedFiles.length ? seedFiles.map((r) => `- ${r}`).join("\n") : "- none detected");
const samples = seedFiles.filter((r) => /(blog|post|project)/i.test(r) && /\.(json|mdx?)$/i.test(r)).slice(0, 3);
for (const rel of samples) {
  const t = await readText(files.find((x) => x.rel === rel).abs);
  if (t) { md.push(`\n### Sample: \`${rel}\``); md.push(fence(path.extname(rel).slice(1), redact(head(t, 40)))); }
}

md.push(`\n## 8. Auth / admin / uploads`);
md.push(`- Auth packages: ${(detected.find(([k]) => k === "Auth")?.[1] ?? []).join(", ") || "none"}`);
md.push(`- Admin/dashboard paths: ${adminPaths.length ? "\n" + adminPaths.map((r) => `  - ${r}`).join("\n") : "none"}`);
md.push(`- Upload/media dirs: ${uploadDirs.length ? uploadDirs.join(", ") : "none"}`);
md.push(`- Media services: ${(detected.find(([k]) => k === "Uploads / media")?.[1] ?? []).join(", ") || "none"}`);

md.push(`\n## 9. Folder tree (depth 3)`);
md.push(fence("text", treeLines.join("\n")));

md.push(`\n## 10. To complete (agent + owner)`);
md.push(`- [ ] **Data source of truth:** which of Project / Post is stored where (DB collection/table, files, CMS, hard-coded)?`);
md.push(`- [ ] **Content format of blog body:** Markdown / HTML / rich-text JSON / blocks?`);
md.push(`- [ ] **Is there an admin/dashboard** that the owner uses to add posts/projects? Keep, port, or retire?`);
md.push(`- [ ] **Is the production DB reachable** from the new site (same connection, read-only user)? Owner supplies the URI privately in \`.env.local\`.`);
md.push(`- [ ] **Image storage:** local /public, Cloudinary, S3, other? Are URLs absolute?`);
md.push(`- [ ] **Slugs / URLs:** which public URLs exist today (must keep or redirect)?`);
md.push(`- [ ] Fill the **Field mapping** table in \`docs/10-data-layer-and-legacy.md\`.`);

await mkdir(path.dirname(outFile), { recursive: true });
await writeFile(outFile, md.join("\n") + "\n", "utf8");
console.log(`Wrote ${path.relative(process.cwd(), outFile)} — ${schemaCandidates.size} schema file(s), ${apiRoutes.length} API route(s), ${envNames.size} env var name(s).`);
