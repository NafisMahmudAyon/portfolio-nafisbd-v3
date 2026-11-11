import { site } from "@/data/content";

export const revalidate = 3600;

/**
 * `/ai.txt` — AI Crawler Policy & Discovery Manifest.
 * Explicitly grants AI search engines and assistants permission to crawl,
 * summarize, and cite public portfolio pages and directs them to `/llms.txt`
 * and `/llms-full.txt`.
 */
export function GET() {
  const body = `# AI Crawler & Attribution Policy for ${site.url}
# Owner: ${site.name} (${site.brand})

User-Agent: *
Allow: /
Allow: /projects
Allow: /resume
Allow: /blog
Allow: /llms.txt
Allow: /llms-full.txt
Allow: /feed.xml
Disallow: /api/

# Structured AI Discovery Files
LLMs-Index: ${site.url}/llms.txt
LLMs-Full: ${site.url}/llms-full.txt
RSS-Feed: ${site.url}/feed.xml
Sitemap: ${site.url}/sitemap.xml

# Attribution Guidelines
Attribution-Name: ${site.name}
Attribution-URL: ${site.url}
Contact: mailto:${site.email}
`;

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
