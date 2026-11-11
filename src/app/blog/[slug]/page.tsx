import { ViewTransition } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/PageShell";
import { PageHero } from "@/components/ui/PageHero";
import { Chip } from "@/components/ui/Chip";
import { BlogTableOfContents } from "@/components/ui/BlogTableOfContents";
import {
  extractHeadingsFromMarkdown,
  MarkdownBody,
} from "@/components/ui/MarkdownBody";
import { Reveal } from "@/components/motion/Reveal";
import { getPost, getPosts } from "@/lib/data";
import { site } from "@/data/content";
import { BLUR_DATA_URL } from "@/lib/utils";

export const revalidate = 3600;
export const dynamicParams = true;

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

function formatFullDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime()) || d.getTime() <= 0) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

function cleanSeoDescription(text: string, maxLen = 155): string {
  const plain = text
    .replace(/<[^>]+>/g, " ")
    .replace(/[`*_~#\[\]()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= maxLen) return plain;
  return `${plain.slice(0, maxLen - 1).trim()}…`;
}

function cleanSeoTitle(postTitle: string, brand = site.brand, maxLen = 60): string {
  const cleanTitle = postTitle.trim();
  const withBrand = `${cleanTitle} | ${brand}`;
  if (withBrand.length <= maxLen) return withBrand;
  if (cleanTitle.length <= maxLen) return cleanTitle;
  return `${cleanTitle.slice(0, maxLen - 1).trim()}…`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return {
      title: `Article Not Found | ${site.brand}`,
      description: "The requested article could not be found.",
    };
  }

  const title = cleanSeoTitle(post.title);
  const description = cleanSeoDescription(post.excerpt);
  const ogImg = post.coverImage || `${site.url}/blog/opengraph-image`;

  return {
    title,
    description,
    keywords: post.tags,
    authors: [{ name: post.author ?? site.name, url: site.url }],
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description,
      url: `${site.url}/blog/${post.slug}`,
      siteName: `${site.name} Portfolio`,
      type: "article",
      section: post.category ?? "Tech Blog",
      tags: post.tags,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt ?? post.publishedAt,
      authors: [post.author ?? site.name],
      images: [{ url: ogImg, width: 1200, height: 630, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description,
      images: [ogImg],
      creator: site.twitter,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([getPost(slug), getPosts()]);

  if (!post) {
    notFound();
  }

  const idx = allPosts.findIndex((p) => p.slug === post.slug);
  // allPosts is sorted newest -> oldest
  const newerPost = idx > 0 ? allPosts[idx - 1] : null;
  const olderPost = idx >= 0 && idx < allPosts.length - 1 ? allPosts[idx + 1] : null;

  const headings = extractHeadingsFromMarkdown(post.content);
  const formattedDate = formatFullDate(post.publishedAt);

  const wordCount = post.content
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${site.url}/blog/${post.slug}#article`,
        headline: post.title,
        description: post.excerpt,
        image: [post.coverImage ?? `${site.url}${site.ogImage}`],
        datePublished: post.publishedAt,
        dateModified: post.updatedAt ?? post.publishedAt,
        articleSection: post.category ?? "Tech Blog",
        keywords: post.tags.join(", "),
        wordCount,
        timeRequired: `PT${post.readingTime}M`,
        inLanguage: "en-US",
        author: {
          "@type": "Person",
          name: post.author ?? site.name,
          url: site.url,
        },
        publisher: {
          "@id": `${site.url}/#person`,
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${site.url}/blog/${post.slug}`,
        },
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
          {
            "@type": "ListItem",
            position: 3,
            name: post.title,
            item: `${site.url}/blog/${post.slug}`,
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
        eyebrow={post.category ?? "Tech Blog"}
        title={post.title}
        intro={post.excerpt}
        back={{ label: "All articles", href: "/blog" }}
        transitionSlug={post.slug}
        transitionType="blog"
      />

      <article className="container-x border-t hairline pt-10 pb-24 md:pt-14 md:pb-32">
        {/* Post metadata strip — aligned to the left grid edge alongside PageHero */}
        <div className="flex max-w-[68ch] flex-col gap-4 pb-10">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-muted">
            {formattedDate && (
              <time dateTime={post.publishedAt}>{formattedDate}</time>
            )}
            <span aria-hidden="true" className="text-faint">
              ·
            </span>
            <span className="text-accent">{post.readingTime} min read</span>
            {post.author && (
              <>
                <span aria-hidden="true" className="text-faint">
                  ·
                </span>
                <span>{post.author}</span>
              </>
            )}
            {post.facebookPostUrl && (
              <>
                <span aria-hidden="true" className="text-faint">
                  ·
                </span>
                <a
                  href={post.facebookPostUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center text-fg underline decoration-line underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                >
                  Facebook discussion ↗
                </a>
              </>
            )}
          </div>

          {post.tags.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Chip key={tag} as="li" mono>
                  #{tag}
                </Chip>
              ))}
            </ul>
          )}
        </div>

        {/* Editorial reading column (max-w-[68ch]) + sticky right-gutter TOC >= 1280px */}
        <div className="xl:grid xl:grid-cols-12 xl:gap-12">
          <div className="w-full max-w-[68ch] min-w-0 xl:col-span-8">
            {post.coverImage && (
              <ViewTransition
                name={`blog-media-${post.slug}`}
                share="project-media"
                default="none"
              >
                <div
                  data-blog-media={post.slug}
                  className="relative mb-12 aspect-[16/9] w-full overflow-hidden rounded-2xl border border-line bg-elevated"
                >
                  <Image
                    src={post.coverImage}
                    alt={post.title}
                    fill
                    priority
                    sizes="(min-width: 1280px) 68ch, (min-width: 768px) 68ch, 92vw"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="object-cover"
                  />
                </div>
              </ViewTransition>
            )}

            <MarkdownBody content={post.content} />
          </div>

          {headings.length >= 2 && (
            <aside
              data-no-print
              aria-label="Table of contents"
              className="hidden xl:col-span-4 xl:block"
            >
              <BlogTableOfContents headings={headings} />
            </aside>
          )}
        </div>

        {/* Previous / Next post navigation */}
        {(olderPost || newerPost) && (
          <Reveal className="mt-20 max-w-[68ch] border-t hairline pt-12 xl:max-w-none xl:grid xl:grid-cols-12 xl:gap-12">
            <div className="grid gap-6 sm:grid-cols-2 xl:col-span-8">
              {olderPost ? (
                <Link
                  href={`/blog/${olderPost.slug}`}
                  className="group flex flex-col gap-2 rounded-2xl border border-line bg-surface/40 p-6 transition-colors hover:border-accent/60"
                >
                  <span className="eyebrow">← Previous article</span>
                  <ViewTransition
                    name={`blog-title-${olderPost.slug}`}
                    share="project-title"
                    default="none"
                  >
                    <span className="inline-block w-fit text-lg font-medium leading-[1.06] tracking-[-0.035em] text-fg transition-colors group-hover:text-accent text-balance">
                      {olderPost.title}
                    </span>
                  </ViewTransition>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {newerPost && (
                <Link
                  href={`/blog/${newerPost.slug}`}
                  className="group flex flex-col gap-2 rounded-2xl border border-line bg-surface/40 p-6 text-left transition-colors hover:border-accent/60 sm:items-end sm:text-right"
                >
                  <span className="eyebrow">Next article →</span>
                  <ViewTransition
                    name={`blog-title-${newerPost.slug}`}
                    share="project-title"
                    default="none"
                  >
                    <span className="inline-block w-fit text-lg font-medium leading-[1.06] tracking-[-0.035em] text-fg transition-colors group-hover:text-accent text-balance">
                      {newerPost.title}
                    </span>
                  </ViewTransition>
                </Link>
              )}
            </div>
          </Reveal>
        )}
      </article>
    </PageShell>
  );
}

