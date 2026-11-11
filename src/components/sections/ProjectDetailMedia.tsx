"use client";

import { useRef, useState, ViewTransition } from "react";
import Image from "next/image";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import {
  MobileScrollFullscreenControl,
  ScrollableProjectImage,
} from "@/components/ui/ProjectScrollPreview";
import { BLUR_DATA_URL, cn } from "@/lib/utils";

/**
 * Hero media well for `/projects/[slug]` with React 19.3 shared-element `<ViewTransition>`
 * (`project-media-${slug}`) matching `ProjectCard`, full-page hover scroll + mobile
 * fullscreen preview when `mode === "scroll"`, and subtle inner-image parallax otherwise.
 */
export function ProjectDetailMedia({
  slug,
  title,
  image,
  fit = "cover",
  mode = "normal",
  gallery,
}: {
  slug?: string;
  title: string;
  image: string;
  fit?: "cover" | "contain";
  mode?: "normal" | "scroll";
  gallery?: string[];
}) {
  const root = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const isContain = fit === "contain";
  const isScroll = mode === "scroll";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOK, () => {
        if (!isContain && !isScroll) {
          gsap.fromTo(
            "[data-detail-hero-img]",
            { scale: 1 },
            {
              scale: 1.05,
              ease: "none",
              scrollTrigger: {
                trigger: "[data-detail-hero-well]",
                start: "top top+=140",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        }
      });
    },
    { scope: root },
  );

  const extraImages = gallery && gallery.length > 1 ? gallery.slice(1) : [];

  const onPointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || !isScroll) return;
    if (
      window.matchMedia(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      ).matches
    ) {
      setIsHovered(true);
    }
  };

  const onPointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || !isScroll) return;
    setIsHovered(false);
  };

  const heroWell = (
    <div
      data-detail-hero-well
      data-project-media={slug}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-line bg-elevated will-motion"
    >
      <div data-detail-hero-img className="relative h-full w-full will-motion">
        {isScroll ? (
          <ScrollableProjectImage
            src={image}
            alt={`${title} preview`}
            isHovered={isHovered}
            priority
          />
        ) : (
          <Image
            src={image}
            alt={`${title} preview`}
            fill
            priority
            sizes="(min-width: 1024px) 58vw, (min-width: 768px) 46vw, 92vw"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className={cn(
              isContain ? "object-contain p-12 sm:p-20" : "object-cover object-top",
            )}
          />
        )}
      </div>
      <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10" />
    </div>
  );

  return (
    <div ref={root} className="flex flex-col gap-8">
      <div className="relative">
        {slug ? (
          <ViewTransition
            name={`project-media-${slug}`}
            share="project-media"
            default="none"
          >
            {heroWell}
          </ViewTransition>
        ) : (
          heroWell
        )}
        {isScroll && <MobileScrollFullscreenControl src={image} title={title} />}
      </div>

      {extraImages.map((src, idx) => (
        <div
          key={src}
          className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line bg-elevated"
        >
          <Image
            src={src}
            alt={`${title} screenshot ${idx + 2}`}
            fill
            sizes="(min-width: 1024px) 58vw, (min-width: 768px) 46vw, 92vw"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            className="object-cover object-top"
          />
        </div>
      ))}
    </div>
  );
}
