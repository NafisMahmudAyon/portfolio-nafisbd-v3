import type { MetadataRoute } from "next";
import { getPosts, getProjects } from "@/lib/data";
import { site } from "@/data/content";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [allProjects, allPosts] = await Promise.all([getProjects(), getPosts()]);
  const now = new Date();

  const latestPostDate = allPosts[0]?.updatedAt
    ? new Date(allPosts[0].updatedAt)
    : allPosts[0]?.publishedAt
      ? new Date(allPosts[0].publishedAt)
      : now;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: site.url,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${site.url}/projects`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${site.url}/blog`,
      lastModified: Number.isNaN(latestPostDate.getTime()) ? now : latestPostDate,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${site.url}/resume`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${site.url}/privacy-policy`,
      lastModified: new Date("2026-10-11"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${site.url}/terms`,
      lastModified: new Date("2026-10-11"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${site.url}/data-deletion`,
      lastModified: new Date("2026-10-11"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${site.url}/llms.txt`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${site.url}/llms-full.txt`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    },
    {
      url: `${site.url}/ai.txt`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${site.url}/feed.xml`,
      lastModified: Number.isNaN(latestPostDate.getTime()) ? now : latestPostDate,
      changeFrequency: "daily",
      priority: 0.7,
    },
  ];

  const projectRoutes: MetadataRoute.Sitemap = allProjects.map((project) => ({
    url: `${site.url}/projects/${project.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const postRoutes: MetadataRoute.Sitemap = allPosts.map((post) => {
    const rawDate = post.updatedAt ?? post.publishedAt;
    const parsed = rawDate ? new Date(rawDate) : now;
    return {
      url: `${site.url}/blog/${post.slug}`,
      lastModified: Number.isNaN(parsed.getTime()) ? now : parsed,
      changeFrequency: "weekly",
      priority: 0.75,
    };
  });

  return [...staticRoutes, ...projectRoutes, ...postRoutes];
}
