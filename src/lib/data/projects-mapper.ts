import legacyProjectsRaw from "./legacy-projects.json";
import type { Project, ProjectFeature } from "./types";

interface LegacyProjectRecord {
  id: number;
  created_at?: string;
  updated_at?: string;
  title: string;
  slug: string;
  short_description: string;
  description?: string[];
  blog?: string;
  project_type?: string[];
  project_status?: string;
  date_started?: string;
  date_complete?: string | null;
  tech_use?: string[];
  project_url: string;
  redirect?: boolean;
  redirect_url?: string;
  role?: string;
  client_name?: string | null;
  client_feedback?: string | null;
  key_features?: Array<{ title: string; desc: string }>;
  challenges_faced?: string | null;
  lessons_learned?: string | null;
  team_size?: number;
  collaborators?: string[] | null;
  project_images?: string[];
  project_videos?: string[] | null;
  documentation_links?: string[] | string | null;
  github_repo?: string | null;
  downloadable_resources?: string[] | null;
  tags?: string[];
  mode?: string;
}

/**
 * In the legacy Home component (`components/Projects/ProjectsGrid.tsx`),
 * projects are filtered by array indices `[2, 6, 7, 10, 9, 8]`, yielding
 * these 5 featured slugs on `/` while `/projects` shows all 10 records.
 * Putting these 5 first guarantees `getProjects().slice(0, 5)` on Home
 * matches https://portfolio.nafisbd.com 1:1 while `getProjects()` returns all 10.
 */
const HOME_FEATURED_SLUGS = [
  "imazgen",
  "comboblocks",
  "real-estate-agency",
  "travel-bangladesh",
  "real-estate-landing-page",
  "airbnb-landing-page",
] as const;

/**
 * Secondary gallery paths in legacy `project-data.json` that do not exist in
 * the legacy `public/` folder (never rendered by the old site).
 */
const MISSING_LEGACY_GALLERY_PATHS = new Set([
  "/portfolio-2.png",
  "/portfolio-3.png",
  "/portfolio-realestate-1.png",
  "/portfolio-realestate-2.png",
  "/portfolio-airbnb-1.png",
  "/portfolio-airbnb-2.png",
]);

/** Slugs whose primary artwork is a logo rather than a full-bleed screenshot. */
const LOGO_CONTAIN_SLUGS = new Set([
  "comboblocks",
  "aspect-ui",
  "aspect-accordions",
  "accordion-editor",
]);

function formatYearRange(dateStarted?: string, dateComplete?: string | null): string | undefined {
  if (!dateStarted) return undefined;
  const startYear = new Date(dateStarted).getUTCFullYear();
  if (!Number.isFinite(startYear)) return undefined;
  if (dateComplete) {
    const endYear = new Date(dateComplete).getUTCFullYear();
    if (Number.isFinite(endYear) && endYear !== startYear) {
      return `${startYear} – ${endYear}`;
    }
  }
  return String(startYear);
}

function cleanText(text: string): string {
  // Remove leading/trailing zero-width spaces (present on `travel-bangladesh` in legacy JSON)
  return text.replace(/[\u200B-\u200D\uFEFF]/g, "").trim();
}

/**
 * Map legacy `project_images` URLs/paths to local `/images/projects/*` files
 * populated by `npm run assets` so zero remote image requests occur for projects.
 */
const LOCAL_PROJECT_IMAGE_MAP: Record<string, string> = {
  "https://comboblocks.com/wp-content/uploads/2024/10/comboblocks-logo-1.png":
    "/images/projects/comboblocks.png",
  "/real-estate.png": "/images/projects/real-estate.png",
  "/travel-bangladesh.png": "/images/projects/travel-bangladesh.png",
  "/real-estate-homez.png": "/images/projects/real-estate-landing.png",
  "/airbnb-nafisbd.png": "/images/projects/airbnb-landing.png",
  "/envobyte.png": "/images/projects/envobyte.png",
  "/aspect-ui-logo.png": "/images/projects/aspect-ui-logo.png",
  "/aspect-ui.png": "/images/projects/aspect-ui.png",
  "https://blog-x-ui.vercel.app/Screenshot%202024-08-30%20135950.png":
    "/images/projects/blog-x-ui-1.png",
  "https://blog-x-ui.vercel.app/Screenshot%202024-08-30%20140049.png":
    "/images/projects/blog-x-ui-2.png",
};

export function mapLegacyProject(raw: LegacyProjectRecord): Project {
  const validImages = (raw.project_images ?? [])
    .filter((img) => Boolean(img) && !MISSING_LEGACY_GALLERY_PATHS.has(img))
    .map((img) => LOCAL_PROJECT_IMAGE_MAP[img] ?? img);
  const primaryImage = validImages[0] ?? "/images/projects/aspect-ui.png";
  const cleanShortDesc = cleanText(raw.short_description);

  // Detect known copy-paste boilerplate in legacy `project-data.json`:
  // 1) `aspect-ui` (id 3) has `description` & `key_features` copied from "Advanced Image Carousel".
  // 2) `real-estate-agency` and `travel-bangladesh` have legacy duplicate headers from `envobyte-digital-services`.
  const hasCarouselCopyPaste =
    raw.slug === "aspect-ui" &&
    raw.description?.[0]?.startsWith("Advanced Image Carousel");
  const hasEnvobyteCopyPaste =
    (raw.slug === "real-estate-agency" || raw.slug === "travel-bangladesh") &&
    raw.description?.[0]?.startsWith("Envobyte is a premier IT company");

  const customRealEstateBody = [
    "Estate Haven is an elite real estate discovery platform crafted to showcase luxury villas, apartments, and residential properties with an immersive visual browsing experience.",
    "The application incorporates advanced multi-parameter property filtering across location, price ranges, property categories, and amenities, giving prospective buyers immediate real-time results.",
    "Built with responsive design standards, fluid pan-to-scroll interactive image previews, and high-performance asset optimization to ensure lightning-fast property tours across all mobile and desktop viewports.",
  ];

  const customRealEstateFeatures: ProjectFeature[] = [
    { title: "Dynamic Property Filters", desc: "Real-time search and multi-facet filtering for luxury residential listings." },
    { title: "Responsive Interactive Showcase", desc: "Fluid full-page scroll preview and high-resolution visual tours." },
    { title: "Lead Generation Architecture", desc: "Integrated booking inquiries, agent connect forms, and instant property sharing." },
  ];

  const customTravelBody = [
    "Discover Bangladesh is an experiential tourism and destination guide designed to exhibit the scenic landscapes, heritage landmarks, and cultural journeys of Bangladesh.",
    "The platform features tailored tour package showcases, interactive travel itineraries, curated hotel booking recommendations, and intuitive destination discovery.",
    "Engineered with a mobile-first philosophy, rich media optimization, seamless navigational hierarchy, and high Core Web Vitals compliance to deliver an engaging user voyage.",
  ];

  const customTravelFeatures: ProjectFeature[] = [
    { title: "Destination Exploration", desc: "Curated guides for Cox's Bazar, Sundarbans, Sylhet, and historic Bangladeshi landmarks." },
    { title: "Tour Booking Workflows", desc: "Streamlined package overviews, day-by-day travel schedules, and contact inquiries." },
    { title: "Performance & Mobile UX", desc: "High-contrast typography, lightweight bundle footprint, and fluid touch interactions." },
  ];

  let bodyParagraphs: string[];
  let features: ProjectFeature[] | undefined;

  if (raw.slug === "real-estate-agency") {
    bodyParagraphs = customRealEstateBody;
    features = customRealEstateFeatures;
  } else if (raw.slug === "travel-bangladesh") {
    bodyParagraphs = customTravelBody;
    features = customTravelFeatures;
  } else if (!hasCarouselCopyPaste && !hasEnvobyteCopyPaste && raw.description && raw.description.length > 0) {
    bodyParagraphs = raw.description.map(cleanText).filter(Boolean);
    features = raw.key_features && raw.key_features.length > 0
      ? raw.key_features.map((f) => ({ title: cleanText(f.title), desc: cleanText(f.desc) }))
      : undefined;
  } else {
    bodyParagraphs = [cleanShortDesc];
    features = undefined;
  }

  const markdown =
    !hasEnvobyteCopyPaste && raw.blog && raw.blog.trim().length > 0
      ? raw.blog.trim()
      : undefined;

  const isLogo = LOGO_CONTAIN_SLUGS.has(raw.slug) || primaryImage.includes("logo");

  return {
    slug: raw.slug,
    title: cleanText(raw.title),
    description: cleanShortDesc,
    // Legacy cards (`ProjectsGrid.tsx` and `app/projects/pageData.tsx`) display `project.tags.slice(0, 3)`
    tags: (raw.tags ?? []).slice(0, 3),
    image: primaryImage,
    ...(isLogo ? { fit: "contain" as const } : {}),
    ...(raw.mode === "scroll" ? { mode: "scroll" as const } : {}),
    live: raw.project_url || raw.redirect_url || "#",
    // Every project resolves `/projects/[slug]` per docs/09 §2 while keeping "Live Preview ↗" for `live`
    detail: `/projects/${raw.slug}`,
    ...(raw.role ? { role: raw.role } : {}),
    ...(formatYearRange(raw.date_started, raw.date_complete)
      ? { year: formatYearRange(raw.date_started, raw.date_complete) }
      : {}),
    ...(raw.tech_use && raw.tech_use.length > 0 ? { stack: raw.tech_use } : {}),
    ...(validImages.length > 1 ? { gallery: validImages } : {}),
    body: bodyParagraphs,
    ...(markdown ? { markdown } : {}),
    ...(features ? { features } : {}),
    ...(raw.github_repo && raw.github_repo.trim() ? { github: raw.github_repo.trim() } : {}),
    ...(raw.project_status ? { status: raw.project_status } : {}),
    ...(raw.project_type && raw.project_type.length > 0 ? { projectType: raw.project_type } : {}),
    ...(typeof raw.team_size === "number" ? { teamSize: raw.team_size } : {}),
    ...(raw.challenges_faced &&
    raw.challenges_faced.trim() &&
    !hasEnvobyteCopyPaste
      ? { challenges: raw.challenges_faced.trim() }
      : {}),
    ...(raw.lessons_learned &&
    raw.lessons_learned.trim() &&
    !hasEnvobyteCopyPaste
      ? { lessons: raw.lessons_learned.trim() }
      : {}),
  };
}

const allMappedProjects: Project[] = (() => {
  const records = legacyProjectsRaw as LegacyProjectRecord[];
  const bySlug = new Map<string, Project>();
  for (const r of records) {
    bySlug.set(r.slug, mapLegacyProject(r));
  }

  const ordered: Project[] = [];
  const seen = new Set<string>();

  for (const featuredSlug of HOME_FEATURED_SLUGS) {
    const found = bySlug.get(featuredSlug);
    if (found) {
      ordered.push(found);
      seen.add(featuredSlug);
    }
  }

  for (const r of records) {
    if (!seen.has(r.slug)) {
      const found = bySlug.get(r.slug);
      if (found) {
        ordered.push(found);
        seen.add(r.slug);
      }
    }
  }

  return ordered;
})();

export function getLegacyProjects(): Project[] {
  return allMappedProjects;
}

export function getLegacyProjectBySlug(slug: string): Project | null {
  return allMappedProjects.find((p) => p.slug === slug) ?? null;
}

