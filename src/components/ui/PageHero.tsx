"use client";

import { ViewTransition } from "react";
import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";

/**
 * Standard top-of-page block for inner routes: breadcrumb, eyebrow, H1, optional intro.
 * Supports optional `transitionSlug` + `transitionType` ("project" | "blog") so
 * `/projects/[slug]` and `/blog/[slug]` participate in React 19.3 shared-element
 * `<ViewTransition>` (`project-title-${slug}` / `blog-title-${slug}`).
 */
export function PageHero({
  eyebrow,
  title,
  intro,
  back,
  transitionSlug,
  transitionType = "project",
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  back?: { label: string; href: string };
  transitionSlug?: string;
  transitionType?: "project" | "blog";
}) {
  const headingNode = (
    <h1
      data-project-title={transitionType === "project" ? transitionSlug : undefined}
      data-blog-title={transitionType === "blog" ? transitionSlug : undefined}
      className="inline-block w-fit max-w-[22ch] text-[length:var(--text-h2)] font-medium leading-[1.06] tracking-[-0.035em] text-balance"
    >
      {title}
    </h1>
  );

  const backNode = back ? (
    <Link
      href={back.href}
      className="eyebrow inline-flex min-h-11 items-center transition-colors hover:text-accent"
    >
      ← {back.label}
    </Link>
  ) : null;

  const eyebrowInner = (
    <>
      <span className="h-px w-10 bg-accent" />
      {eyebrow}
    </>
  );

  const introNode = intro ? (
    <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted md:text-xl">
      {intro}
    </p>
  ) : null;

  if (transitionSlug) {
    return (
      <header className="container-x pb-14 md:pb-20">
        {backNode && <div className="mb-6">{backNode}</div>}
        <div className="eyebrow mb-6 flex items-center gap-4">{eyebrowInner}</div>
        <ViewTransition
          name={`${transitionType}-title-${transitionSlug}`}
          share="project-title"
          default="none"
        >
          {headingNode}
        </ViewTransition>
        {introNode}
      </header>
    );
  }

  return (
    <header className="container-x pb-14 md:pb-20">
      {backNode && <Reveal className="mb-6">{backNode}</Reveal>}
      <Reveal className="eyebrow mb-6 flex items-center gap-4">
        {eyebrowInner}
      </Reveal>
      <Reveal delay={0.08}>{headingNode}</Reveal>
      {introNode && <Reveal delay={0.12}>{introNode}</Reveal>}
    </header>
  );
}
