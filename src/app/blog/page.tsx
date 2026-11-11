import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { PageHero } from "@/components/ui/PageHero";
import { BlogIndexList } from "@/components/sections/BlogIndexList";
import { getPosts } from "@/lib/data";
import { site } from "@/data/content";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Tech Blog & AI Tutorials | Nafis Mahmud Ayon",
  description:
    "Daily tech articles, deep-dive tutorials, modern JavaScript, TypeScript, AI engineering, web performance, and free developer tools by Nafis Mahmud Ayon.",
  keywords: [
    "Tech Blog",
    "JavaScript Tutorials",
    "TypeScript Guide",
    "AI Development",
    "Next.js Tutorials",
    "Web Development",
    "Frontend Architecture",
    "Free Developer Resources",
  ],
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Tech Blog & AI Tutorials | Nafis Mahmud Ayon",
    description:
      "Daily tech insights, guides, and tutorials on modern web development, TypeScript, and AI engineering.",
    url: `${site.url}/blog`,
    siteName: `${site.name} Portfolio`,
    images: [
      {
        url: `${site.url}/blog/opengraph-image`,
        width: 1200,
        height: 630,
        alt: `${site.name} Tech Blog & Tutorials`,
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Tech Blog & AI Tutorials | Nafis Mahmud Ayon",
    description:
      "Daily tech insights, guides, and tutorials on modern web development, TypeScript, and AI engineering.",
    images: [`${site.url}/blog/opengraph-image`],
  },
};

export default async function BlogPage() {
  const posts = await getPosts();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${site.url}/blog#blog`,
        name: "Tech Blog & AI Tutorials | Nafis Mahmud Ayon",
        description:
          "Daily tech articles, deep-dive tutorials, modern JavaScript, TypeScript, AI engineering, web performance, and free developer tools by Nafis Mahmud Ayon.",
        url: `${site.url}/blog`,
        inLanguage: "en-US",
        author: {
          "@id": `${site.url}/#person`,
        },
        blogPost: posts.slice(0, 20).map((p) => ({
          "@type": "BlogPosting",
          headline: p.title,
          description: p.excerpt,
          url: `${site.url}/blog/${p.slug}`,
          datePublished: p.publishedAt,
          dateModified: p.updatedAt ?? p.publishedAt,
          author: {
            "@type": "Person",
            name: p.author ?? site.name,
            url: site.url,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: site.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Tech Blog",
            item: `${site.url}/blog`,
          },
        ],
      },
    ],
  };

  return (
    <PageShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageHero
        eyebrow="Tech Blog"
        title="Tech Blog & Tutorials"
        intro="Daily developer insights, modern JavaScript & TypeScript patterns, AI workflows, and practical step-by-step tutorials posted to Facebook and the web."
        back={{ label: "Back home", href: "/" }}
      />
      <BlogIndexList posts={posts} />
    </PageShell>
  );
}
