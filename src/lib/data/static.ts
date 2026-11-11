import { projects } from "@/data/content";
import { getLegacyProjectBySlug, getLegacyProjects } from "./projects-mapper";
import type { ContentRepository, Post } from "./types";

/**
 * Static provider — reads the 10 legacy projects from `src/lib/data/legacy-projects.json`
 * (falling back to `src/data/content.ts`) and has no DB posts.
 * Keeps the site working with zero database setup.
 */
const posts: Post[] = [];

export const staticRepository: ContentRepository = {
  async getProjects() {
    const legacy = getLegacyProjects();
    return legacy.length > 0 ? legacy : projects.items;
  },
  async getProject(slug) {
    return (
      getLegacyProjectBySlug(slug) ??
      projects.items.find((p) => p.slug === slug) ??
      null
    );
  },
  async getPosts() {
    return posts.filter((p) => p.published).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  },
  async getPost(slug) {
    return posts.find((p) => p.slug === slug && p.published) ?? null;
  },
};
