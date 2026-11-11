"use client";

import { useRef } from "react";
import Link from "next/link";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Reveal } from "@/components/motion/Reveal";
import { projects, type Project } from "@/data/content";
import { pad } from "@/lib/utils";

export function Projects({ items }: { items: Project[] }) {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const counterCurrentRef = useRef<HTMLSpanElement>(null);

  const totalCount = pad(items.length);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop (>= 1024px): pinned horizontal scroll v2 — 1 ScrollTrigger, cached geometry, 0 layout reads per frame
      mm.add(`${MQ.desktop} and ${MQ.motionOK}`, () => {
        const t = track.current;
        const p = pin.current;
        if (!t || !p) return;

        const projectCards = gsap.utils.toArray<HTMLElement>("[data-project-card]", t);
        const progressEl = p.querySelector<HTMLElement>("[data-progress]");
        const ticks = gsap.utils.toArray<HTMLElement>("[data-tick]", p);

        const setProgress = progressEl ? gsap.quickSetter(progressEl, "scaleX") : null;
        const cardEntries = projectCards.map((card) => {
          const parallaxEl = card.querySelector<HTMLElement>("[data-card-parallax]");
          const metaEl = card.querySelector<HTMLElement>("[data-card-meta]");
          const isContain = parallaxEl?.dataset.fit === "contain";
          const isScroll = parallaxEl?.dataset.mode === "scroll";
          return {
            card,
            center: 0,
            isContain,
            isScroll,
            setScale: gsap.quickSetter(card, "scale"),
            setOpacity: gsap.quickSetter(card, "opacity"),
            setImgX: parallaxEl && !isScroll ? gsap.quickSetter(parallaxEl, "xPercent") : null,
            setMetaX: metaEl ? gsap.quickSetter(metaEl, "x", "px") : null,
          };
        });

        let maxDist = 0;
        let viewW = p.clientWidth || window.innerWidth;
        let lastActiveIdx = -1;

        const measureGeometry = () => {
          viewW = p.clientWidth || window.innerWidth;
          maxDist = Math.max(0, t.scrollWidth - viewW);
          for (const entry of cardEntries) {
            entry.center = entry.card.offsetLeft + entry.card.offsetWidth * 0.5;
          }
        };

        const applyFrame = (progress: number) => {
          setProgress?.(progress);
          const currentX = progress * maxDist;
          const viewCenter = currentX + viewW * 0.46;
          const denom = Math.max(1, viewW * 0.72);

          let closestIdx = 0;
          let minAbs = Infinity;

          for (let i = 0; i < cardEntries.length; i++) {
            const entry = cardEntries[i];
            const raw = (entry.center - viewCenter) / denom;
            const abs = Math.abs(raw);
            if (abs < minAbs) {
              minAbs = abs;
              closestIdx = i;
            }

            const norm = gsap.utils.clamp(-1, 1, raw);
            const focus = 1 - Math.abs(norm);

            entry.setScale(0.965 + 0.035 * focus);
            entry.setOpacity(0.85 + 0.15 * focus);
            entry.setImgX?.(norm * (entry.isContain ? 2.5 : 5.5));
            entry.setMetaX?.(-norm * 10);
          }

          if (closestIdx !== lastActiveIdx && cardEntries.length > 0) {
            lastActiveIdx = closestIdx;
            if (counterCurrentRef.current) {
              counterCurrentRef.current.textContent = pad(closestIdx + 1);
            }
            ticks.forEach((tick, idx) => {
              tick.dataset.active = idx === closestIdx ? "true" : "false";
            });
          }
        };

        measureGeometry();
        applyFrame(0);

        gsap.to(t, {
          x: () => -Math.max(0, t.scrollWidth - (p.clientWidth || window.innerWidth)),
          ease: "none",
          scrollTrigger: {
            trigger: p,
            start: "top top",
            end: () => `+=${Math.max(0, t.scrollWidth - (p.clientWidth || window.innerWidth))}`,
            pin: true,
            scrub: 0.75,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onRefresh: (self) => {
              measureGeometry();
              applyFrame(self.progress);
            },
            onUpdate: (self) => {
              applyFrame(self.progress);
            },
          },
        });
      });

      // Mobile / tablet (< 1024px): stacked cards with reversible entrance + in-view image parallax (P3-04)
      mm.add(`${MQ.mobile} and ${MQ.motionOK}`, () => {
        gsap.utils.toArray<HTMLElement>("[data-card]").forEach((card) => {
          gsap.from(card, {
            y: 44,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 88%",
              toggleActions: "play none none reverse",
            },
          });

          const parallaxEl = card.querySelector<HTMLElement>("[data-card-parallax]");
          if (
            parallaxEl &&
            parallaxEl.dataset.fit !== "contain" &&
            parallaxEl.dataset.mode !== "scroll"
          ) {
            gsap.fromTo(
              parallaxEl,
              { yPercent: -5 },
              {
                yPercent: 5,
                ease: "none",
                scrollTrigger: {
                  trigger: card,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          }
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="projects" ref={root} className="pt-[clamp(6rem,14vw,12rem)] pb-16 lg:pb-0">
      <div className="container-x">
        <SectionHeading index={3} eyebrow={projects.eyebrow} title={projects.title} />
      </div>

      <div
        ref={pin}
        className="relative mt-14 flex flex-col justify-center lg:mt-4 lg:min-h-[100svh] lg:overflow-x-clip lg:py-12 motion-reduce:lg:overflow-x-auto"
      >
        <div
          ref={track}
          className="flex flex-col gap-16 px-[clamp(1.25rem,4vw,3.5rem)] lg:w-max lg:flex-row lg:items-start lg:gap-10 lg:pl-[calc(max(0px,(100vw-88rem)/2)+clamp(1.25rem,4vw,3.5rem))] lg:pr-[clamp(1.25rem,4vw,3.5rem)]"
        >
          {items.map((p, i) => (
            <ProjectCard key={p.slug} p={p} index={i} variant="rail" />
          ))}

          <div
            data-card
            className="flex shrink-0 items-center justify-start lg:w-[min(28vw,380px)] lg:justify-center lg:self-center"
          >
            <Link
              href={projects.more.href}
              data-cursor="Open"
              className="group inline-flex min-h-14 items-center gap-4 text-2xl font-medium tracking-tight transition-colors hover:text-accent sm:text-3xl md:text-4xl active:scale-95"
            >
              <span>{projects.more.label}</span>
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-line transition-all duration-500 ease-out-expo group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink">
                →
              </span>
            </Link>
          </div>
        </div>

        {/* Desktop scrubbed progress bar + live 01/05 index counter */}
        <div
          aria-hidden="true"
          className="container-x mt-10 hidden items-center gap-6 lg:flex"
        >
          <div className="flex items-baseline gap-1.5 font-mono text-xs tracking-[0.16em]">
            <span ref={counterCurrentRef} className="text-accent">
              01
            </span>
            <span className="text-faint">/</span>
            <span className="text-muted">{totalCount}</span>
          </div>

          <div className="relative h-px flex-1 bg-line">
            <div
              data-progress
              className="h-px origin-left scale-x-0 bg-accent will-motion"
            />
          </div>

          <div className="flex items-center gap-2">
            {items.map((item, idx) => (
              <span
                key={item.slug}
                data-tick
                data-active={idx === 0 ? "true" : "false"}
                className="h-1.5 w-1.5 rounded-full bg-line transition-colors duration-200 data-[active=true]:bg-accent"
              />
            ))}
          </div>
        </div>
      </div>

      <Reveal className="container-x mt-10 hidden">
        <Link
          href={projects.more.href}
          className="inline-flex min-h-11 items-center gap-2 font-medium text-accent active:scale-95"
        >
          <span>{projects.more.label}</span>
          <span aria-hidden="true">→</span>
        </Link>
      </Reveal>
    </section>
  );
}
