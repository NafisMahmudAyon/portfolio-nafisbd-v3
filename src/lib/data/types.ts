import type { Project, ProjectFeature } from "@/data/content";

export type { Project, ProjectFeature };

/**
 * Canonical shapes the UI consumes. The legacy database/schema is mapped INTO
 * these inside a provider (see docs/10-data-layer-and-legacy.md → Field mapping).
 * Components never import a DB driver or a legacy model.
 */
export type PostContentFormat = "markdown" | "html" | "blocks";

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  /** Body in the format given by contentFormat */
  content: string;
  contentFormat: PostContentFormat;
  coverImage?: string;
  category?: string;
  tags: string[];
  author?: string;
  authorRole?: string;
  authorImage?: string;
  /** ISO 8601 */
  publishedAt: string;
  updatedAt?: string;
  /** Minutes; computed from content when the source has no value */
  readingTime: number;
  views?: number;
  likes?: number;
  facebookPostUrl?: string;
  /** Drafts must never be returned by a provider to public pages */
  published: boolean;
};

/** Every data source (static file, MongoDB, SQL, CMS…) implements this. */
export interface ContentRepository {
  getProjects(): Promise<Project[]>;
  getProject(slug: string): Promise<Project | null>;
  getPosts(): Promise<Post[]>;
  getPost(slug: string): Promise<Post | null>;
}

export const readingTimeFromText = (text: string) =>
  Math.max(1, Math.round(text.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 220));

/** Parse legacy `readTime` strings like `"5 min read"` into integer minutes, or compute from text. */
export const parseLegacyReadTime = (readTime: string | undefined, content: string): number => {
  if (readTime) {
    const match = /(\d+)/.exec(readTime);
    if (match) {
      const minutes = parseInt(match[1], 10);
      if (Number.isFinite(minutes) && minutes > 0) return minutes;
    }
  }
  return readingTimeFromText(content);
};
