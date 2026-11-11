"use client";

import { useEffect } from "react";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { PageHero } from "@/components/ui/PageHero";
import { Reveal } from "@/components/motion/Reveal";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageShell>
      <PageHero
        eyebrow="Error"
        title="Something went wrong"
        intro="An unexpected error interrupted this view. You can retry loading or return home."
        back={{ label: "Back home", href: "/" }}
      />

      <section aria-label="Error recovery" className="container-x pb-24 md:pb-36">
        <Reveal>
          <div className="flex flex-wrap items-center gap-4 border-t border-line pt-10">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-accent-ink transition-transform duration-300 ease-out-expo hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>Try again</span>
              <span aria-hidden="true">↻</span>
            </button>
            <Link
              href="/"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-surface/60 px-6 py-3 text-sm font-medium text-fg transition-colors hover:border-accent hover:text-accent active:scale-[0.98]"
            >
              <span>Return home</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
      </section>
    </PageShell>
  );
}

