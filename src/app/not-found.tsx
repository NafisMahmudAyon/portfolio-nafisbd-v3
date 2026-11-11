import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/motion/Reveal";

export default function NotFound() {
  return (
    <PageShell>
      <PageHero
        eyebrow="404"
        title="Page not found"
        intro="The route you requested doesn't exist or has moved."
        back={{ label: "Back home", href: "/" }}
      />

      <section aria-label="Recovery navigation" className="container-x pb-24 md:pb-36">
        <Reveal>
          <div className="flex flex-wrap items-center gap-4 border-t border-line pt-10">
            <Link
              href="/"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-ink transition-transform duration-300 ease-out-expo hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Return home</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/projects"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-surface/60 px-6 py-3 text-sm font-medium text-fg transition-colors hover:border-accent hover:text-accent active:scale-[0.98]"
            >
              <span>All projects</span>
            </Link>
            <Link
              href="/blog"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-surface/60 px-6 py-3 text-sm font-medium text-fg transition-colors hover:border-accent hover:text-accent active:scale-[0.98]"
            >
              <span>Tech Blog</span>
            </Link>
          </div>
        </Reveal>
      </section>
    </PageShell>
  );
}

