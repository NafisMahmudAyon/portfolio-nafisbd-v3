"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { ScrubText } from "@/components/motion/ScrubText";
import { Reveal } from "@/components/motion/Reveal";
import { ScrollFade } from "@/components/motion/ScrollFade";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { about, experience, site, socials } from "@/data/content";
import { BLUR_DATA_URL } from "@/lib/utils";

export function About() {
  const root = useRef<HTMLElement>(null);
  const [imgOk, setImgOk] = useState(true);
  const [lead, ...rest] = about.paragraphs;
  const primaryLocation = experience.items[0]?.location;

  // Portrait: subtle clip-path reveal + inner parallax (scale stays >= 1.09 so yPercent never exposes frame edge)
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
        const reveal = {
          trigger: "[data-portrait-wrap]",
          start: "top 90%",
          end: "top 35%",
          scrub: true,
        };
        gsap.fromTo(
          "[data-portrait]",
          { clipPath: "inset(12% 12% 12% 12% round 24px)" },
          { clipPath: "inset(0% 0% 0% 0% round 24px)", ease: "none", scrollTrigger: reveal },
        );
        gsap.fromTo(
          "[data-portrait-img]",
          { scale: 1.18 },
          { scale: 1.09, ease: "none", scrollTrigger: reveal },
        );
        gsap.fromTo(
          "[data-portrait-img]",
          { yPercent: 4 },
          {
            yPercent: -4,
            ease: "none",
            scrollTrigger: {
              trigger: "[data-portrait-wrap]",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section id="about" ref={root} className="section-y relative">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-line/35">
        <div data-section-rule className="h-full w-full origin-left bg-line will-motion" />
      </div>
      <div className="container-x">
        <SectionHeading index={1} eyebrow={about.eyebrow} title={about.title} />

        <div className="mt-16 grid gap-14 lg:mt-24 lg:grid-cols-12 lg:gap-12">
          {/* Sticky Portrait + Meta Rail */}
          <div className="min-w-0 lg:col-span-5 xl:col-span-4">
            <div data-portrait-wrap className="w-full max-w-sm lg:sticky lg:top-28">
              <div
                data-portrait
                className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-line bg-elevated will-motion"
              >
                {imgOk ? (
                  <Image
                    data-portrait-img
                    src={about.portrait}
                    alt={site.name}
                    fill
                    sizes="(min-width: 1280px) 26vw, (min-width: 1024px) 34vw, 88vw"
                    placeholder="blur"
                    blurDataURL={BLUR_DATA_URL}
                    className="object-cover object-top will-motion"
                    onError={() => setImgOk(false)}
                    priority={false}
                  />
                ) : (
                  <div className="grid h-full place-items-center font-mono text-6xl text-faint">
                    NA
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg/45 via-transparent to-transparent" />
                <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10" />
              </div>

              <Reveal delay={0.08} className="mt-6">
                <div className="border-b hairline pb-4">
                  <p className="text-lg font-medium tracking-tight text-fg">{site.name}</p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs uppercase tracking-[0.12em] text-muted">
                    <span>Frontend Web Developer</span>
                    {primaryLocation && (
                      <>
                        <span aria-hidden="true" className="text-accent">
                          ·
                        </span>
                        <span>{primaryLocation}</span>
                      </>
                    )}
                  </p>
                </div>

                <ul aria-label="Social profiles" className="mt-4 grid grid-cols-2 gap-2">
                  {socials.map((s) => (
                    <li key={s.label} className="min-w-0">
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex min-h-11 items-center justify-between gap-2 rounded-full border border-line bg-surface/50 px-4 py-2 text-sm text-muted transition-colors hover:border-accent/80 hover:bg-elevated hover:text-fg active:scale-95"
                      >
                        <span className="truncate">{s.label}</span>
                        <span
                          aria-hidden="true"
                          className="shrink-0 font-mono text-xs text-faint transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                        >
                          ↗
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>

          {/* Editorial Copy */}
          <div className="flex min-w-0 flex-col gap-10 lg:col-span-7 xl:col-span-8 lg:pl-4">
            <ScrubText
              text={lead}
              className="max-w-[34ch] text-[length:var(--text-lead)] font-medium leading-[1.28] tracking-[-0.02em] text-pretty"
            />

            <ScrollFade distance={24} className="flex flex-col gap-8 border-t hairline pt-10">
              {rest.map((p, i) => (
                <Reveal
                  key={i}
                  delay={0.05 * (i + 1)}
                  className="max-w-[62ch] text-base leading-[1.7] text-muted text-pretty md:text-lg"
                >
                  <p>{p}</p>
                </Reveal>
              ))}
            </ScrollFade>
          </div>
        </div>
      </div>
    </section>
  );
}
