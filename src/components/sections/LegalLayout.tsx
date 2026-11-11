import { PageShell } from "@/components/layout/PageShell";
import { PageHero } from "@/components/ui/PageHero";

export type LegalTocItem = {
  id: string;
  label: string;
};

/**
 * Shared legal document template (/privacy-policy, /terms) — P5-04.
 * Uses PageShell + PageHero + .prose-site tokens, with a sticky left-rail
 * contents list on desktop, a collapsed <details> contents drawer on mobile,
 * and zero decorative motion beyond PageHero's Reveal.
 */
export function LegalLayout({
  title,
  lastUpdated,
  toc,
  children,
}: {
  title: string;
  lastUpdated: string;
  toc: LegalTocItem[];
  children: React.ReactNode;
}) {
  return (
    <PageShell>
      <PageHero
        eyebrow="Legal"
        title={title}
        intro={`Last Updated: ${lastUpdated}`}
        back={{ label: "Back home", href: "/" }}
      />

      <section aria-label={`${title} content`} className="container-x pb-24 md:pb-36">
        <div className="border-t border-line pt-10 md:pt-14">
          {/* Mobile collapsed contents list */}
          <details
            data-no-print
            className="group mb-10 rounded-2xl border border-line bg-surface/60 px-5 py-3.5 lg:hidden"
          >
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-mono text-xs uppercase tracking-[0.18em] text-fg [&::-webkit-details-marker]:hidden">
              <span>On this page</span>
              <span
                aria-hidden="true"
                className="text-muted transition-transform duration-300 group-open:rotate-180"
              >
                ↓
              </span>
            </summary>
            <nav aria-label="Document contents" className="mt-3 border-t border-line/70 pt-3">
              <ol className="flex flex-col gap-1 text-sm text-muted">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="inline-flex min-h-11 w-full items-center py-1 transition-colors hover:text-accent"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </details>

          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            {/* Desktop sticky left-rail contents list */}
            <aside data-no-print className="hidden lg:col-span-4 lg:block">
              <div className="sticky top-28">
                <p className="eyebrow mb-5">Contents</p>
                <nav aria-label="Document contents">
                  <ol className="flex flex-col border-l border-line pl-4 text-sm text-muted">
                    {toc.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className="inline-flex min-h-10 items-center py-1.5 leading-snug transition-colors hover:text-accent"
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </div>
            </aside>

            {/* Prose reading column */}
            <div className="lg:col-span-8">
              <div className="prose-site max-w-[68ch]">{children}</div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

