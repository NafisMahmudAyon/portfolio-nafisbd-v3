"use client";

export type SharedTransitionKind = "project" | "blog" | null;

/**
 * Extracts `[slug]` when `pathname` is a single project detail route (`/projects/[slug]`).
 */
export function extractProjectSlugFromPath(pathname: string): string | null {
  const match = /^\/projects\/([^/?#]+)$/.exec(pathname);
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Extracts `[slug]` when `pathname` is a single blog post route (`/blog/[slug]`).
 */
export function extractBlogSlugFromPath(pathname: string): string | null {
  const match = /^\/blog\/([^/?#]+)$/.exec(pathname);
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Determines whether a route change between `fromPath` and `toPath` is a shared-element
 * View Transition (`ProjectCard` ↔ `/projects/[slug]` or `BlogIndexList` ↔ `/blog/[slug]`),
 * and returns the transition kind and active item slug.
 */
export function resolveSharedViewTransition(
  fromPath: string,
  toPath: string,
): {
  isSharedTransition: boolean;
  kind: SharedTransitionKind;
  slug: string | null;
} {
  const fromProjectSlug = extractProjectSlugFromPath(fromPath);
  const toProjectSlug = extractProjectSlugFromPath(toPath);

  if (toProjectSlug) {
    return {
      isSharedTransition: true,
      kind: "project",
      slug: toProjectSlug,
    };
  }

  if (fromProjectSlug && (toPath === "/projects" || toPath === "/")) {
    return {
      isSharedTransition: true,
      kind: "project",
      slug: fromProjectSlug,
    };
  }

  const fromBlogSlug = extractBlogSlugFromPath(fromPath);
  const toBlogSlug = extractBlogSlugFromPath(toPath);

  if (toBlogSlug) {
    return {
      isSharedTransition: true,
      kind: "blog",
      slug: toBlogSlug,
    };
  }

  if (fromBlogSlug && toPath === "/blog") {
    return {
      isSharedTransition: true,
      kind: "blog",
      slug: fromBlogSlug,
    };
  }

  return {
    isSharedTransition: false,
    kind: null,
    slug: null,
  };
}
