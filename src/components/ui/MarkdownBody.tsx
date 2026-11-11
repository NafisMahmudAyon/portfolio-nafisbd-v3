import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypeHighlight from "rehype-highlight";
import GithubSlugger from "github-slugger";
import { cn } from "@/lib/utils";

export type TocHeading = {
  id: string;
  text: string;
  level: 2 | 3;
};

/**
 * Deterministic heading extractor matching github-slugger / rehype-slug
 * so Server Components can build sticky Table of Contents rails without client DOM scraping.
 */
export function extractHeadingsFromMarkdown(markdown: string): TocHeading[] {
  const slugger = new GithubSlugger();
  const headings: TocHeading[] = [];

  // Strip fenced code blocks so `# comments` inside code aren't treated as headings
  const stripped = markdown.replace(/```[\s\S]*?```/g, "");
  const lines = stripped.split(/\r?\n/);

  for (const line of lines) {
    const match = /^(#{1,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;

    // `#` inside markdown body is demoted to `<h2>` by MarkdownBody
    const rawLevel = match[1].length;
    const level: 2 | 3 = rawLevel === 3 ? 3 : 2;
    const rawText = match[2]
      .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/[`*_~]/g, "")
      .trim();

    if (!rawText) continue;

    const id = slugger.slug(rawText);
    if (!id) continue;

    headings.push({ id, text: rawText, level });
  }

  return headings;
}

/**
 * Server-rendered GFM Markdown body styled via `.prose-site` (docs/10 §6).
 * Ships 0 KB of client JS and excludes raw HTML execution (`rehype-raw` omitted).
 */
export function MarkdownBody({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div className={cn("prose-site", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSlug, rehypeHighlight]}
        components={{
          // Demote top-level `#` headings inside Markdown bodies to `<h2>` so `<PageHero>` owns the sole `<h1>`
          h1: ({ children, ...props }) => <h2 {...props}>{children}</h2>,
          // Make horizontally scrollable code blocks & tables keyboard-focusable on narrow viewports (WCAG 2.1.1)
          pre: ({ children, ...props }) => (
            <pre tabIndex={0} {...props}>
              {children}
            </pre>
          ),
          table: ({ children, ...props }) => (
            <div tabIndex={0} className="my-6 w-full overflow-x-auto rounded-2xl border border-line">
              <table {...props}>{children}</table>
            </div>
          ),
          a: ({ href, children, ...props }) => {
            const isExternal = Boolean(href && /^https?:\/\//i.test(href));
            return (
              <a
                href={href}
                {...(isExternal
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                {...props}
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

