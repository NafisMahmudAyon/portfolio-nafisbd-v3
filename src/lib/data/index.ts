import { cache } from "react";
import { invalidatePostsCache, mongoRepository } from "./mongodb";
import { staticRepository } from "./static";
import type { ContentRepository } from "./types";

export * from "./types";
export { invalidatePostsCache };

/**
 * Single entry point for content. Pages (server components) call these functions;
 * they never know where the data lives.
 *
 * DATA_SOURCE (env):
 *   "static"  (default) → src/lib/data/legacy-projects.json + static posts
 *   "mongodb" → MongoDB (`BlogPost` Mongoose model) for posts + legacy-projects.json for projects
 */
function resolve(): ContentRepository {
  const source = process.env.DATA_SOURCE ?? "static";
  switch (source) {
    case "static":
      return staticRepository;
    case "mongodb":
      return mongoRepository;
    default:
      throw new Error(
        `DATA_SOURCE="${source}" has no provider yet. Implement it in src/lib/data/ (see docs/10-data-layer-and-legacy.md).`,
      );
  }
}

export const getProjects = cache(() => resolve().getProjects());
export const getProject = cache((slug: string) => resolve().getProject(slug));
export const getPosts = cache(() => resolve().getPosts());
export const getPost = cache((slug: string) => resolve().getPost(slug));
