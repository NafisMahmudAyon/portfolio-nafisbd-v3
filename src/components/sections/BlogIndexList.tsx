"use client";

import { useMemo, useState, ViewTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { StickyFilterBar } from "@/components/ui/StickyFilterBar";
import { Reveal } from "@/components/motion/Reveal";
import type { Post } from "@/lib/data";
import { BLUR_DATA_URL, pad } from "@/lib/utils";

const PAGE_SIZE = 12;

function formatPostDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime()) || d.getTime() <= 0) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(d);
}

function prepareBlogRowForViewTransition(linkEl: HTMLElement): void {
  const titleEl = linkEl.querySelector<HTMLElement>("[data-blog-title]");
  if (!titleEl) return;

  titleEl.style.transition = "none";
  titleEl.style.transform = "translate3d(0, 0, 0)";
  titleEl.style.color = "var(--color-fg)";

  if (typeof window !== "undefined") {
    const titleRect = titleEl.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    if (titleRect.bottom > vh - 12) {
      const delta = titleRect.bottom - vh + 36;
      window.scrollTo({ top: window.scrollY + delta, behavior: "auto" });
    } else if (titleRect.top < 72) {
      const delta = titleRect.top - 96;
      window.scrollTo({ top: Math.max(0, window.scrollY + delta), behavior: "auto" });
    }
  }
}

export function BlogIndexList({ posts }: { posts: Post[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) {
      if (p.category) {
        counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries());
  }, [posts]);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return posts;
    return posts.filter((p) => p.category === selectedCategory);
  }, [posts, selectedCategory]);

  const visiblePosts = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  if (posts.length === 0) {
    return (
      <section aria-label="Articles" className="container-x pb-24 md:pb-32">
        <div className="border-y hairline py-16">
          <p className="eyebrow text-accent">Archive</p>
          <p className="mt-3 max-w-xl text-lg text-muted text-pretty">
            No published articles are available right now. Check back soon for new tutorials and engineering notes.
          </p>
        </div>

        <Reveal className="mt-16">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent transition-opacity hover:opacity-80"
          >
            <span>← Back to home</span>
          </Link>
        </Reveal>
      </section>
    );
  }

  return (
    <div>
      {categories.length > 1 && (
        <StickyFilterBar
          ariaLabel="Filter articles by category"
          items={[
            { value: "All", label: "All", count: posts.length },
            ...categories.map(([cat, count]) => ({
              value: cat,
              label: cat,
              count,
            })),
          ]}
          selectedValue={selectedCategory}
          onSelect={(val) => {
            setSelectedCategory(val);
            setVisibleCount(PAGE_SIZE);
          }}
        />
      )}

      <section aria-label="Articles" className="container-x pt-8 pb-24 md:pt-12 md:pb-32">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visiblePosts.map((post, idx) => {
            const dateStr = formatPostDate(post.publishedAt);
            const cover = post.coverImage || "/images/profile.png";

            return (
              <article
                key={post.slug}
                data-blog-card={post.slug}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface/40 transition-all duration-300 hover:border-accent/40 hover:bg-surface/80 hover:shadow-[0_16px_40px_-15px_rgba(0,0,0,0.6)]"
              >
                <div>
                  {/* Visual Media Header / Cover Thumbnail */}
                  <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-line/60 bg-elevated">
                    <ViewTransition
                      name={`blog-media-${post.slug}`}
                      share="project-media"
                      default="none"
                    >
                      <Image
                        src={cover}
                        alt={post.title}
                        fill
                        sizes="(min-width: 1280px) 30vw, (min-width: 768px) 46vw, 92vw"
                        placeholder="blur"
                        blurDataURL={BLUR_DATA_URL}
                        className="object-cover transition-transform duration-500 ease-out-expo group-hover:scale-105"
                      />
                    </ViewTransition>
                    
                    {/* Category pill on image */}
                    {post.category && (
                      <span className="absolute top-3 left-3 rounded-full border border-line/80 bg-bg/80 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent backdrop-blur-md">
                        {post.category}
                      </span>
                    )}

                    <span className="absolute top-3 right-3 rounded-full border border-line/80 bg-bg/80 px-2 py-0.5 font-mono text-[10px] text-muted backdrop-blur-md">
                      {post.readingTime} min
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="p-5 sm:p-6">
                    {/* Index + Date metadata */}
                    <div className="flex items-center gap-2 font-mono text-xs text-muted mb-3">
                      <span className="text-accent">{pad(idx + 1)}</span>
                      <span aria-hidden="true" className="text-faint">
                        ·
                      </span>
                      {dateStr && <time dateTime={post.publishedAt}>{dateStr}</time>}
                    </div>

                    {/* Article Title */}
                    <ViewTransition
                      name={`blog-title-${post.slug}`}
                      share="project-title"
                      default="none"
                    >
                      <h2
                        data-blog-title={post.slug}
                        className="text-lg font-medium leading-snug tracking-tight text-fg transition-colors group-hover:text-accent sm:text-xl line-clamp-2"
                      >
                        {post.title}
                      </h2>
                    </ViewTransition>

                    {/* Excerpt */}
                    {post.excerpt && (
                      <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-muted line-clamp-3">
                        {post.excerpt}
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer with tags and full card link */}
                <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-2">
                  <div className="flex items-center justify-between border-t border-line/50 pt-3.5">
                    {post.tags.length > 0 ? (
                      <ul className="flex flex-wrap gap-1.5 overflow-hidden max-h-6">
                        {post.tags.slice(0, 2).map((tag) => (
                          <li
                            key={tag}
                            className="rounded border border-line/70 bg-bg/40 px-1.5 py-0.5 font-mono text-[10px] text-muted"
                          >
                            #{tag}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span />
                    )}

                    <span className="inline-flex items-center gap-1 font-mono text-xs text-muted transition-transform duration-300 ease-out-expo group-hover:translate-x-1 group-hover:text-accent whitespace-nowrap">
                      Read article →
                    </span>
                  </div>

                  {/* Clickable overlay link */}
                  <Link
                    href={`/blog/${post.slug}`}
                    onClick={(e) => prepareBlogRowForViewTransition(e.currentTarget)}
                    data-cursor="Read"
                    aria-label={`Read article: ${post.title}`}
                    className="absolute inset-0 z-10"
                  >
                    <span className="sr-only">Read {post.title}</span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {hasMore && (
          <div className="mt-14 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface/60 px-6 py-3 text-sm font-medium text-fg transition-colors hover:border-accent hover:text-accent active:scale-95"
            >
              <span>Load more articles</span>
              <span className="font-mono text-xs text-muted">
                ({filtered.length - visibleCount} remaining)
              </span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
