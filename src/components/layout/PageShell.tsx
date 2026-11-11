import { Footer } from "@/components/layout/Footer";

/**
 * Wrapper for EVERY inner route (/blog, /projects, /projects/[slug], legal pages).
 * Header, cursor, smooth scroll and progress bar come from the root layout, so
 * wrapping a page in <PageShell> is what guarantees the same chrome everywhere.
 * Top padding clears the fixed header (h-16 mobile / h-20 desktop).
 */
export function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main id="main" className="pt-28 md:pt-36">
        {children}
      </main>
      <Footer />
    </>
  );
}
