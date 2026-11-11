"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { experience } from "@/data/content";
import { pad } from "@/lib/utils";

export function Experience() {
  const root = useRef<HTMLElement>(null);

  // Timeline spine draws itself as you scroll; each role node lights up and reverses cleanly
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOK, () => {
        gsap.fromTo(
          "[data-section-rule]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top 92%",
              end: "top 55%",
              scrub: 0.6,
            },
          },
        );
        gsap.fromTo(
          "[data-spine]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-timeline]",
              start: "top 70%",
              end: "bottom 60%",
              scrub: true,
            },
          },
        );
        gsap.utils.toArray<HTMLElement>("[data-dot]").forEach((dot) => {
          gsap.fromTo(
            dot,
            { backgroundColor: "var(--color-bg)", scale: 0.8 },
            {
              backgroundColor: "var(--color-accent)",
              scale: 1,
              duration: 0.35,
              ease: "power2.out",
              scrollTrigger: {
                trigger: dot,
                start: "top 68%",
                toggleActions: "play none none reverse",
              },
            },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="experience" ref={root} className="section-y relative">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-line/35">
        <div data-section-rule className="h-full w-full origin-left bg-line will-motion" />
      </div>
      <div className="container-x">
        <SectionHeading index={4} eyebrow={experience.eyebrow} title={experience.title} />

        <div data-timeline className="relative mt-16 lg:mt-24">
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-[7px] top-3 w-px bg-line md:left-[11px]"
          >
            <div data-spine className="h-full w-px origin-top bg-accent will-motion" />
          </div>

          <ol className="flex flex-col gap-12 md:gap-16 lg:gap-20">
            {experience.items.map((r, index) => (
              <li
                key={r.title + r.period}
                className="relative min-w-0 pl-8 sm:pl-10 md:pl-16"
              >
                <span
                  data-dot
                  aria-hidden="true"
                  className="absolute left-0 top-3 h-[15px] w-[15px] rounded-full border border-accent bg-bg will-motion md:h-[23px] md:w-[23px]"
                />

                <div className="grid min-w-0 gap-5 lg:grid-cols-12 lg:gap-10">
                  {/* Sticky desktop date & location rail */}
                  <div className="min-w-0 lg:col-span-4">
                    <div className="lg:sticky lg:top-28 lg:pt-2">
                      <Reveal>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs text-muted">
                            {pad(index + 1)}
                          </span>
                          <span aria-hidden="true" className="h-px w-6 bg-line" />
                          <p className="font-mono text-sm text-accent">{r.period}</p>
                        </div>
                        <p className="mt-2 text-sm text-muted">{r.location}</p>
                      </Reveal>
                    </div>
                  </div>

                  {/* Role card */}
                  <Reveal delay={0.08} className="min-w-0 lg:col-span-8">
                    <div className="group rounded-2xl border border-line/80 bg-surface/40 p-5 transition-colors duration-300 hover:border-accent/45 hover:bg-surface sm:p-8">
                      <h3 className="text-2xl font-medium tracking-tight text-balance sm:text-3xl md:text-4xl">
                        <span>{r.title}</span>
                        <span className="text-muted"> — </span>
                        <a
                          href={r.companyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-baseline gap-1.5 underline decoration-line decoration-1 underline-offset-8 transition-colors hover:text-accent hover:decoration-accent"
                        >
                          <span>{r.company}</span>
                          <span
                            aria-hidden="true"
                            className="font-mono text-xs text-faint transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                          >
                            ↗
                          </span>
                        </a>
                      </h3>

                      <p className="mt-5 max-w-[62ch] text-base leading-[1.7] text-muted text-pretty md:text-lg">
                        {r.summary}
                      </p>

                      <ul
                        aria-label={`${r.title} technologies`}
                        className="mt-6 flex flex-wrap gap-1.5 sm:gap-2"
                      >
                        {r.stack.map((s) => (
                          <li
                            key={s}
                            className="rounded-full border border-line bg-bg/60 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-muted transition-colors hover:border-accent/70 hover:text-fg sm:px-3"
                          >
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
