"use client";

import { useRef, useState, ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "@/lib/gsap";
import type { Project } from "@/data/content";
import {
  MobileScrollFullscreenControl,
  ScrollableProjectImage,
} from "@/components/ui/ProjectScrollPreview";
import { BLUR_DATA_URL, cn, pad } from "@/lib/utils";

const MAX_TILT_DEG = 2.8;

export function ProjectCard({
  p,
  index,
  variant = "rail",
}: {
  p: Project;
  index: number;
  variant?: "rail" | "grid";
}) {
  const cardRef = useRef<HTMLElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const quickTilt = useRef<{
    rx: gsap.QuickToFunc;
    ry: gsap.QuickToFunc;
    sx: gsap.QuickToFunc;
    sy: gsap.QuickToFunc;
    so: gsap.QuickToFunc;
  } | null>(null);

  const ensureQuickTo = () => {
    if (quickTilt.current || !tiltRef.current || !spotRef.current) return quickTilt.current;
    gsap.set(tiltRef.current, { transformPerspective: 960, transformStyle: "preserve-3d" });
    quickTilt.current = {
      rx: gsap.quickTo(tiltRef.current, "rotateX", { duration: 0.38, ease: "power3.out" }),
      ry: gsap.quickTo(tiltRef.current, "rotateY", { duration: 0.38, ease: "power3.out" }),
      sx: gsap.quickTo(spotRef.current, "--card-x", { duration: 0.3, ease: "power3.out" }),
      sy: gsap.quickTo(spotRef.current, "--card-y", { duration: 0.3, ease: "power3.out" }),
      so: gsap.quickTo(spotRef.current, "opacity", { duration: 0.28, ease: "power2.out" }),
    };
    return quickTilt.current;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    if (
      !window.matchMedia(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      ).matches
    ) {
      return;
    }

    const qt = ensureQuickTo();
    if (!qt) return;

    if (!isHovered) {
      setIsHovered(true);
    }

    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;

    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top) / r.height;

    qt.ry((nx - 0.5) * 2 * MAX_TILT_DEG);
    qt.rx((0.5 - ny) * 2 * MAX_TILT_DEG);
    qt.sx(nx * 100);
    qt.sy(ny * 100);
    qt.so(1);
  };

  const onPointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    setIsHovered(false);
    if (!quickTilt.current) return;
    quickTilt.current.rx(0);
    quickTilt.current.ry(0);
    quickTilt.current.so(0);
  };

  const isContain = p.fit === "contain";
  const isScroll = p.mode === "scroll";
  const isRail = variant === "rail";
  const HeadingTag = isRail ? "h3" : "h2";
  const detailHref = p.detail;

  const prepareCardForViewTransition = () => {
    setIsHovered(false);
    // Flatten any active 3D hover tilt, spotlight, scroll preview offset, or rail dim before View Transition captures the card snapshot
    if (tiltRef.current) {
      gsap.set(tiltRef.current, { rotateX: 0, rotateY: 0 });
      const scrollImg = tiltRef.current.querySelector<HTMLElement>("[data-scroll-preview-img]");
      if (scrollImg) {
        scrollImg.style.transitionDuration = "0ms";
        scrollImg.style.transform = "translate3d(0, 0px, 0)";
      }
    }
    if (spotRef.current) {
      gsap.set(spotRef.current, { opacity: 0 });
    }
    if (cardRef.current) {
      gsap.set(cardRef.current, { opacity: 1, scale: 1 });

      // Ensure both the card media and the card title below it are inside the viewport
      // so React 19.3's ViewTransition viewport check pairs BOTH media and title even if
      // the user clicks the top of a partially below-the-fold card.
      const titleEl = cardRef.current.querySelector<HTMLElement>("[data-project-title]");
      if (titleEl) {
        const titleLink = titleEl.querySelector<HTMLElement>("a");
        if (titleLink) {
          titleLink.style.transition = "none";
          titleLink.style.color = "var(--color-fg)";
        }
      }
      if (titleEl && typeof window !== "undefined") {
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
  };

  const mediaInner = (
    <ViewTransition
      name={`project-media-${p.slug}`}
      share="project-media"
      default="none"
    >
      <div
        ref={tiltRef}
        data-project-media={p.slug}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line bg-elevated transition-transform duration-150 active:scale-[0.985] will-motion"
      >
        <div
          data-card-parallax
          data-fit={p.fit ?? "cover"}
          data-mode={p.mode ?? "normal"}
          className={cn(
            "relative h-full w-full will-motion",
            isRail && !isContain && !isScroll && "scale-[1.12]",
          )}
        >
          {isScroll ? (
            <ScrollableProjectImage
              src={p.image}
              alt={`${p.title} preview`}
              isHovered={isHovered}
            />
          ) : (
            <Image
              src={p.image}
              alt={`${p.title} preview`}
              fill
              sizes="(min-width: 1024px) 58vw, (min-width: 768px) 46vw, 92vw"
              placeholder="blur"
              blurDataURL={BLUR_DATA_URL}
              className={cn(
                "transition-transform duration-[1100ms] ease-out-expo group-hover:scale-[1.035]",
                isContain ? "object-contain p-12 sm:p-16" : "object-cover object-top",
              )}
            />
          )}
        </div>

        {/* Fine-pointer soft radial spotlight */}
        <div
          ref={spotRef}
          aria-hidden="true"
          style={
            {
              "--card-x": 50,
              "--card-y": 50,
              background:
                "radial-gradient(420px circle at calc(var(--card-x) * 1%) calc(var(--card-y) * 1%), rgba(198,244,50,0.14), transparent 65%)",
            } as React.CSSProperties
          }
          className="pointer-events-none absolute inset-0 opacity-0"
        />

        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-bg/55 via-transparent to-transparent" />
      </div>
    </ViewTransition>
  );

  return (
    <article
      ref={cardRef}
      data-card
      data-project-card={p.slug}
      className={cn(
        "group relative flex flex-col gap-6 will-motion",
        isRail ? "shrink-0 lg:w-[min(45vw,680px)]" : "w-full",
      )}
    >
      <div className="relative">
        {detailHref ? (
          <Link
            href={detailHref}
            onClick={prepareCardForViewTransition}
            data-cursor="View"
            aria-label={`${p.title} — view project details`}
            className="block"
          >
            {mediaInner}
          </Link>
        ) : (
          <a
            href={p.live}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="Visit"
            aria-label={`${p.title} — live preview (opens in new tab)`}
            className="block"
          >
            {mediaInner}
          </a>
        )}
        {isScroll && <MobileScrollFullscreenControl src={p.image} title={p.title} />}
      </div>

      <div
        data-card-meta
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6 will-motion"
      >
        <div className="max-w-xl min-w-0">
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-xs text-accent">{pad(index + 1)}</span>
            <ViewTransition
              name={`project-title-${p.slug}`}
              share="project-title"
              default="none"
            >
              <HeadingTag
                data-project-title={p.slug}
                className="inline-block w-fit text-2xl font-medium leading-[1.06] tracking-[-0.035em] md:text-3xl"
              >
                {detailHref ? (
                  <Link
                    href={detailHref}
                    onClick={prepareCardForViewTransition}
                    className="transition-colors hover:text-accent"
                  >
                    {p.title}
                  </Link>
                ) : (
                  p.title
                )}
              </HeadingTag>
            </ViewTransition>
          </div>
          <p
            className={cn(
              "mt-3 text-sm leading-relaxed text-muted text-pretty md:text-base",
              isRail ? "line-clamp-4" : "line-clamp-3",
            )}
          >
            {p.description}
          </p>
          <ul className="mt-4 flex flex-wrap gap-x-2.5 gap-y-1">
            {p.tags.map((t) => (
              <li key={t} className="font-mono text-[11px] uppercase tracking-wider text-muted">
                #{t}
              </li>
            ))}
          </ul>
        </div>
        <a
          href={p.live}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 self-start items-center gap-1.5 rounded-full border border-line bg-surface/50 px-4 py-2 text-sm transition-colors hover:border-accent hover:text-accent active:scale-95"
        >
          <span>Live Preview</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  );
}
