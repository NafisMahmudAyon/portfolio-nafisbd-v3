import type mongoose from "mongoose";
import { connectDB } from "@/lib/server/db";
import { BlogPostModel } from "./legacy-models";
import { getLegacyProjectBySlug, getLegacyProjects } from "./projects-mapper";
import {
  parseLegacyReadTime,
  type ContentRepository,
  type Post,
} from "./types";

let warnedMissingUri = false;

async function connectMongo(): Promise<typeof mongoose | null> {
  if (!process.env.MONGODB_URI) {
    if (!warnedMissingUri) {
      warnedMissingUri = true;
      console.warn(
        "[data/mongodb] MONGODB_URI is not set in environment variables; returning empty posts list.",
      );
    }
    if (process.env.MONGODB_STRICT === "true") {
      throw new Error("MONGODB_URI is required when MONGODB_STRICT=true.");
    }
    return null;
  }

  try {
    return await connectDB();
  } catch (err) {
    if (process.env.MONGODB_STRICT === "true") {
      throw err;
    }
    console.warn(
      "[data/mongodb] Could not connect to MongoDB; falling back to empty posts list:",
      err instanceof Error ? err.message : String(err),
    );
    return null;
  }
}

interface RawLegacyBlogPost {
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  coverImage?: string;
  category?: string;
  tags?: unknown[];
  author?: string;
  authorRole?: string;
  authorImage?: string;
  readTime?: string;
  isPublished?: boolean;
  publishedAt?: Date | string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
  views?: number;
  likes?: number;
  facebookPostUrl?: string;
}

function toIsoString(val: Date | string | undefined, fallback?: Date | string): string {
  const candidate = val ?? fallback;
  if (!candidate) return new Date(0).toISOString();
  const date = candidate instanceof Date ? candidate : new Date(candidate);
  return Number.isNaN(date.getTime()) ? new Date(0).toISOString() : date.toISOString();
}

function deriveExcerpt(excerpt: string | undefined, content: string): string {
  const trimmed = excerpt?.trim();
  if (trimmed) return trimmed;
  const plain = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[#>*_`~\[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > 160 ? `${plain.slice(0, 157)}...` : plain;
}

export function toPost(doc: RawLegacyBlogPost): Post {
  const content = String(doc.content ?? "");
  const publishedAt = toIsoString(doc.publishedAt, doc.createdAt);
  const updatedAt = doc.updatedAt ? toIsoString(doc.updatedAt) : undefined;
  const tags = Array.isArray(doc.tags)
    ? doc.tags.map((t) => String(t).trim()).filter(Boolean)
    : [];

  return {
    slug: String(doc.slug ?? "").trim(),
    title: String(doc.title ?? "").trim(),
    excerpt: deriveExcerpt(doc.excerpt, content),
    content,
    contentFormat: "markdown",
    ...(doc.coverImage && doc.coverImage.trim()
      ? { coverImage: doc.coverImage.trim() }
      : {}),
    ...(doc.category && doc.category.trim()
      ? { category: doc.category.trim() }
      : {}),
    tags,
    ...(doc.author && doc.author.trim() ? { author: doc.author.trim() } : {}),
    ...(doc.authorRole && doc.authorRole.trim()
      ? { authorRole: doc.authorRole.trim() }
      : {}),
    ...(doc.authorImage && doc.authorImage.trim()
      ? { authorImage: doc.authorImage.trim() }
      : {}),
    publishedAt,
    ...(updatedAt ? { updatedAt } : {}),
    readingTime: parseLegacyReadTime(doc.readTime, content),
    ...(typeof doc.views === "number" ? { views: doc.views } : {}),
    ...(typeof doc.likes === "number" ? { likes: doc.likes } : {}),
    ...(doc.facebookPostUrl && doc.facebookPostUrl.trim()
      ? { facebookPostUrl: doc.facebookPostUrl.trim() }
      : {}),
    published: Boolean(doc.isPublished),
  };
}

interface PostsMemoryCache {
  posts: Post[] | null;
  expiresAt: number;
  inFlight: Promise<Post[]> | null;
}

declare global {
  var __nafisbdPostsMemCache: PostsMemoryCache | undefined;
}

const memCache: PostsMemoryCache =
  globalThis.__nafisbdPostsMemCache ??
  (globalThis.__nafisbdPostsMemCache = {
    posts: null,
    expiresAt: 0,
    inFlight: null,
  });

const MEM_CACHE_TTL_MS = 60_000;

export function invalidatePostsCache(): void {
  memCache.posts = null;
  memCache.expiresAt = 0;
  memCache.inFlight = null;
}

async function fetchPublishedPostsCached(): Promise<Post[]> {
  const now = Date.now();
  if (memCache.posts && now < memCache.expiresAt) {
    return memCache.posts;
  }
  if (memCache.inFlight) {
    return memCache.inFlight;
  }

  memCache.inFlight = (async () => {
    const conn = await connectMongo();
    if (!conn) return [];

    try {
      const docs = await BlogPostModel.find({ isPublished: true })
        .sort({ publishedAt: -1, createdAt: -1 })
        .lean<RawLegacyBlogPost[]>();
      const mapped = docs
        .map(toPost)
        .filter((p) => p.published && Boolean(p.slug));
      memCache.posts = mapped;
      memCache.expiresAt = Date.now() + MEM_CACHE_TTL_MS;
      return mapped;
    } catch (err) {
      if (process.env.MONGODB_STRICT === "true") throw err;
      console.warn(
        "[data/mongodb] Failed to query published blog posts:",
        err instanceof Error ? err.message : String(err),
      );
      return memCache.posts ?? [];
    } finally {
      memCache.inFlight = null;
    }
  })();

  return memCache.inFlight;
}

/**
 * Hybrid legacy provider (`DATA_SOURCE="mongodb"`):
 * - Projects come from the legacy `public/project-data.json` dataset (10 items, in-memory).
 * - Blog posts come from MongoDB (`BlogPost` Mongoose model, `isPublished: true`, read-only)
 *   with a deduplicated in-memory cache so page metadata, body, sitemap, and AI endpoints
 *   never wait on duplicate DB round-trips.
 */
export const mongoRepository: ContentRepository = {
  async getProjects() {
    return getLegacyProjects();
  },

  async getProject(slug: string) {
    return getLegacyProjectBySlug(slug);
  },

  async getPosts() {
    return fetchPublishedPostsCached();
  },

  async getPost(slug: string) {
    const cleanSlug = slug.trim();
    if (!cleanSlug) return null;

    // Fast path: check in-memory cached posts list first (0ms DB round-trip)
    const cachedList = await fetchPublishedPostsCached();
    const fromCache = cachedList.find((p) => p.slug === cleanSlug);
    if (fromCache) return fromCache;

    const conn = await connectMongo();
    if (!conn) return null;

    try {
      const doc = await BlogPostModel.findOne({
        slug: cleanSlug,
        isPublished: true,
      }).lean<RawLegacyBlogPost | null>();
      if (!doc) return null;
      const mapped = toPost(doc);
      return mapped.published ? mapped : null;
    } catch (err) {
      if (process.env.MONGODB_STRICT === "true") throw err;
      console.warn(
        `[data/mongodb] Failed to query blog post "${cleanSlug}":`,
        err instanceof Error ? err.message : String(err),
      );
      return null;
    }
  },
};

