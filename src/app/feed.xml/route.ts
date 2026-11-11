import { site } from "@/data/content";
import { getPosts } from "@/lib/data";

export const revalidate = 3600;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/**
 * `/feed.xml` — RSS 2.0 Syndication Feed for all published Tech Blog articles.
 * Used by search engines, RSS readers, and SEO/AI discovery tools.
 */
export async function GET() {
  const posts = await getPosts();
  const lastBuildDate =
    posts[0]?.publishedAt && !Number.isNaN(new Date(posts[0].publishedAt).getTime())
      ? new Date(posts[0].publishedAt).toUTCString()
      : new Date().toUTCString();

  const itemsXml = posts
    .map((post) => {
      const postUrl = `${site.url}/blog/${post.slug}`;
      const pubDate = !Number.isNaN(new Date(post.publishedAt).getTime())
        ? new Date(post.publishedAt).toUTCString()
        : new Date().toUTCString();
      const categoriesXml = [
        ...(post.category ? [`<category>${escapeXml(post.category)}</category>`] : []),
        ...post.tags.map((t) => `<category>${escapeXml(t)}</category>`),
      ].join("");

      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(postUrl)}</link>
      <guid isPermaLink="true">${escapeXml(postUrl)}</guid>
      <pubDate>${pubDate}</pubDate>
      <author>${escapeXml(site.email)} (${escapeXml(post.author ?? site.name)})</author>
      <description>${escapeXml(post.excerpt)}</description>
      ${categoriesXml}
    </item>`;
    })
    .join("\n");

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml("Tech Blog & AI Tutorials | Nafis Mahmud Ayon")}</title>
    <link>${site.url}/blog</link>
    <description>${escapeXml("Daily tech articles, deep-dive tutorials, modern JavaScript, TypeScript, AI engineering, web performance, and free developer tools by Nafis Mahmud Ayon.")}</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${site.url}/feed.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>
`;

  return new Response(rssXml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

