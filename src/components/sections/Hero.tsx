"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useInView } from "motion/react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/lenis";
import { HERO_REVEAL_EVENT } from "@/components/layout/Intro";
import { Magnetic } from "@/components/motion/Magnetic";
import { hero, projects, resumeCv, skills } from "@/data/content";

const CORE_STACK = [
  "React",
  "Next.js",
  "TypeScript",
  "Tailwind CSS",
  "WordPress",
  "Gutenberg",
] as const;

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const quickSpotRef = useRef<{
    mouseX: gsap.QuickToFunc;
    mouseY: gsap.QuickToFunc;
    touchX: gsap.QuickToFunc;
    touchY: gsap.QuickToFunc;
    alpha: gsap.QuickToFunc;
    cardX?: gsap.QuickToFunc;
    cardY?: gsap.QuickToFunc;
  } | null>(null);

  // Pause the infinite scroll-cue loop whenever the hero scrolls out of view (P1-03 / docs/07)
  const inView = useInView(root, { amount: 0.05 });

  // Progressive-enhancement entrance + scroll-linked exit + mouse/touch spotlight (P1-03, P3-06)
  // SSR HTML renders at full visibility (opacity: 1, transform: none) so LCP never waits on JS.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MQ.motionOK, () => {
        if (spotRef.current) {
          quickSpotRef.current = {
            mouseX: gsap.quickTo(spotRef.current, "--spot-x", {
              duration: 0.6,
              ease: "power3.out",
            }),
            mouseY: gsap.quickTo(spotRef.current, "--spot-y", {
              duration: 0.6,
              ease: "power3.out",
            }),
            touchX: gsap.quickTo(spotRef.current, "--spot-x", {
              duration: 0.24,
              ease: "power2.out",
            }),
            touchY: gsap.quickTo(spotRef.current, "--spot-y", {
              duration: 0.24,
              ease: "power2.out",
            }),
            alpha: gsap.quickTo(spotRef.current, "--spot-alpha", {
              duration: 0.35,
              ease: "power2.out",
            }),
            cardX: cardRef.current
              ? gsap.quickTo(cardRef.current, "x", {
                  duration: 0.7,
                  ease: "power3.out",
                })
              : undefined,
            cardY: cardRef.current
              ? gsap.quickTo(cardRef.current, "y", {
                  duration: 0.7,
                  ease: "power3.out",
                })
              : undefined,
          };
        }

        // Entrance sequence: waits for the homepage loader (`Intro.tsx`) curtain to lift
        // so the full letter-by-letter animation is seen from the very first character.
        const skipIntro = new URLSearchParams(window.location.search).has("skipIntro");
        const introTl = gsap.timeline({
          paused: true,
          defaults: { ease: "expo.out" },
        });
        introTl
          .fromTo(
            "[data-hero-eyebrow]",
            { y: 14, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.65 },
            0.02,
          )
          .fromTo(
            "[data-hero-char]",
            {
              yPercent: 110,
              scale: 0.3,
              opacity: 0,
              transformOrigin: "50% 100%",
            },
            {
              yPercent: 0,
              scale: 1,
              opacity: 1,
              transformOrigin: "50% 100%",
              duration: 0.82,
              stagger: 0.038,
              ease: "expo.out",
            },
            0.08,
          )
          .fromTo(
            "[data-hero-sub]",
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75, stagger: 0.08 },
            0.48,
          )
          .fromTo(
            "[data-hero-panel]",
            { y: 24, opacity: 0, scale: 0.97 },
            { y: 0, opacity: 1, scale: 1, duration: 0.9 },
            0.36,
          );

        const playEntrance = () => {
          if (introTl.progress() === 0 && !introTl.isActive()) {
            introTl.play(0);
          }
        };

        let fallbackTimer: number | undefined;
        if (skipIntro) {
          introTl.progress(1);
        } else if (
          window.__nafisbdIntroState === "revealed" ||
          !document.querySelector("[data-intro-loader]")
        ) {
          playEntrance();
        } else {
          // Hold at frame 0 behind the loader curtain until `Intro` fires HERO_REVEAL_EVENT
          introTl.pause(0);
          window.addEventListener(HERO_REVEAL_EVENT, playEntrance, { once: true });
          fallbackTimer = window.setTimeout(playEntrance, 1600);
        }

        const st = {
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        };
        gsap.fromTo(
          "[data-hero-content]",
          { yPercent: 0, opacity: 1 },
          {
            yPercent: -12,
            opacity: 0,
            ease: "none",
            immediateRender: false,
            scrollTrigger: st,
          },
        );
        gsap.to("[data-hero-bg]", {
          yPercent: 22,
          scale: 1.08,
          ease: "none",
          scrollTrigger: st,
        });
        gsap.to("[data-hero-cue]", {
          opacity: 0,
          ease: "none",
          scrollTrigger: { ...st, end: "15% top" },
        });

        return () => {
          window.removeEventListener(HERO_REVEAL_EVENT, playEntrance);
          if (fallbackTimer !== undefined) {
            window.clearTimeout(fallbackTimer);
          }
        };
      });

      return () => {
        quickSpotRef.current = null;
      };
    },
    { scope: root },
  );

  const updateSpotlight = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const xPct = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));

    const qs = quickSpotRef.current;
    if (qs) {
      if (e.pointerType === "touch") {
        qs.touchX(xPct);
        qs.touchY(yPct);
        qs.alpha(0.14);
      } else {
        qs.mouseX(xPct);
        qs.mouseY(yPct);
        qs.cardX?.(((xPct - 50) / 50) * 8);
        qs.cardY?.(((yPct - 50) / 50) * 8);
      }
    } else if (spotRef.current) {
      spotRef.current.style.setProperty("--spot-x", String(xPct));
      spotRef.current.style.setProperty("--spot-y", String(yPct));
    }
  };

  const relaxTouchSpotlight = (e: React.PointerEvent<HTMLElement>) => {
    const qs = quickSpotRef.current;
    if (!qs) return;
    if (e.pointerType === "touch") {
      qs.alpha(0.1);
    } else {
      qs.cardX?.(0);
      qs.cardY?.(0);
    }
  };

  const words = hero.name.split(" ");
  const totalSkillsCount = skills.groups.reduce(
    (acc, group) => acc + group.items.length,
    0,
  );

  return (
    <section
      id="home"
      ref={root}
      onPointerMove={updateSpotlight}
      onPointerDown={updateSpotlight}
      onPointerUp={relaxTouchSpotlight}
      onPointerLeave={relaxTouchSpotlight}
      onPointerCancel={relaxTouchSpotlight}
      className="relative isolate flex min-h-svh items-center overflow-hidden pt-22 pb-12 touch-pan-y sm:pt-28 sm:pb-16 lg:py-24"
    >
      {/* Background layers */}
      <div data-hero-bg className="pointer-events-none absolute inset-0 -z-10 will-motion">
        <div
          ref={spotRef}
          style={
            {
              "--spot-x": 58,
              "--spot-y": 38,
              "--spot-alpha": 0.11,
              background:
                "radial-gradient(680px circle at calc(var(--spot-x) * 1%) calc(var(--spot-y) * 1%), rgba(198,244,50,var(--spot-alpha)), transparent 62%)",
            } as React.CSSProperties
          }
          className="absolute inset-0"
        />
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--color-line) 1px, transparent 1px)",
            backgroundSize: "calc(100% / 6) 100%",
            maskImage: "linear-gradient(to bottom, black 20%, transparent 95%)",
          }}
        />
      </div>

      <div data-hero-content className="container-x w-full will-motion">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8 xl:gap-12">
          {/* Left column: Eyebrow, Display Name, Tagline, CTAs, Mobile Telemetry Strip */}
          <div className="lg:col-span-7">
            <div
              data-hero-eyebrow
              className="mb-5 flex flex-wrap items-center justify-between gap-3 sm:mb-6"
            >
              <p className="eyebrow flex items-center gap-3">
                <span className="h-px w-7 bg-accent sm:w-8" />
                {hero.eyebrow}
              </p>

              <span className="inline-flex items-center gap-2 rounded-full border border-line/90 bg-surface/75 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted backdrop-blur-md sm:text-[11px]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                </span>
                <span>{resumeCv.role}</span>
                <span aria-hidden="true" className="text-faint">
                  ·
                </span>
                <span className="text-fg/90">BD</span>
              </span>
            </div>

            <h1
              aria-label={hero.name}
              className="text-balance text-[clamp(2.85rem,13vw,4.6rem)] font-medium leading-[0.93] tracking-[-0.04em] sm:text-[clamp(4rem,10vw,6.2rem)] lg:text-[clamp(4.6rem,7vw,7.4rem)]"
            >
              <span className="sr-only">{hero.name}</span>
              {words.map((w, wordIdx) => (
                <span key={w} className="mask block" aria-hidden="true">
                  <span data-hero-word className="block">
                    {Array.from(w).map((ch, charIdx) => (
                      <span
                        key={`${w}-${charIdx}`}
                        data-hero-char
                        className="inline-block origin-bottom will-motion"
                      >
                        {ch}
                      </span>
                    ))}
                    {wordIdx === words.length - 1 && (
                      <span
                        data-hero-char
                        className="inline-block origin-bottom text-accent will-motion"
                      >
                        .
                      </span>
                    )}
                  </span>
                </span>
              ))}
            </h1>

            <p
              data-hero-sub
              className="mt-6 max-w-[54ch] text-pretty text-[15px] leading-relaxed text-muted sm:mt-8 sm:text-lg lg:text-xl"
            >
              {hero.tagline}
            </p>

            {/* Primary & Secondary CTAs — balanced 2-col on mobile, inline on sm+ */}
            <div
              data-hero-sub
              className="mt-7 grid grid-cols-2 gap-3 sm:mt-9 sm:flex sm:flex-wrap sm:items-center"
            >
              <Magnetic strength={0.24}>
                <button
                  type="button"
                  onClick={() => scrollToTarget("#projects", -64)}
                  data-cursor="View"
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-accent px-5 py-3 text-sm font-medium text-accent-ink transition-transform active:scale-95 sm:w-auto sm:px-7"
                >
                  View projects
                </button>
              </Magnetic>
              <Magnetic strength={0.2}>
                <button
                  type="button"
                  onClick={() => scrollToTarget("#contact", -64)}
                  className="inline-flex min-h-12 w-full items-center justify-center rounded-full border border-line bg-surface/50 px-5 py-3 text-sm text-fg transition-colors hover:border-fg active:scale-95 sm:w-auto sm:px-7"
                >
                  Contact me
                </button>
              </Magnetic>
            </div>

            {/* Compact Mobile/Tablet Studio Spec Bar (visible below lg) */}
            <div
              data-hero-sub
              className="mt-7 grid grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-surface/60 backdrop-blur-md lg:hidden"
            >
              <div className="px-3 py-3 sm:px-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  Experience
                </p>
                <p className="mt-0.5 font-mono text-sm font-medium text-fg sm:text-base">
                  04+ <span className="text-accent">Yrs</span>
                </p>
              </div>
              <div className="px-3 py-3 sm:px-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  Shipped
                </p>
                <p className="mt-0.5 font-mono text-sm font-medium text-fg sm:text-base">
                  {projects.items.length}{" "}
                  <span className="text-accent">Builds</span>
                </p>
              </div>
              <div className="px-3 py-3 sm:px-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  Stack
                </p>
                <p className="mt-0.5 truncate font-mono text-xs font-medium text-fg sm:text-sm">
                  React · Next · WP
                </p>
              </div>
            </div>
          </div>

          {/* Right column (lg+): Architectural Studio System & Craft Showcase Panel */}
          <div data-hero-panel className="hidden lg:col-span-5 lg:block">
            <div
              ref={cardRef}
              className="relative overflow-hidden rounded-3xl border border-line bg-surface/70 p-6 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.75)] backdrop-blur-xl will-motion xl:p-7"
            >
              {/* Subtle top-right radial accent glow inside the card */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-accent/12 blur-3xl"
              />

              {/* Architectural header bar */}
              <div className="flex items-center justify-between border-b border-line/80 pb-4">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-line" />
                  <span className="h-2.5 w-2.5 rounded-full bg-line" />
                  <span className="h-2.5 w-2.5 rounded-full bg-accent/80" />
                  <span className="ml-2 font-mono text-[11px] tracking-[0.12em] text-muted">
                    nafisbd.studio // architecture
                  </span>
                </div>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">
                  v3.0
                </span>
              </div>

              {/* Interactive SVG Geometric Blueprint & System Core */}
              <div className="relative my-5 flex h-52 items-center justify-center overflow-hidden rounded-2xl border border-line/70 bg-bg/70">
                {/* Subtle blueprint coordinate grid */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-35"
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, var(--color-line) 1px, transparent 1px), linear-gradient(to bottom, var(--color-line) 1px, transparent 1px)",
                    backgroundSize: "28px 28px",
                  }}
                />

                {/* Corner coordinate tags */}
                <span className="pointer-events-none absolute top-3 left-3.5 font-mono text-[10px] tracking-[0.14em] text-faint">
                  SYS // UI-UX
                </span>
                <span className="pointer-events-none absolute top-3 right-3.5 font-mono text-[10px] tracking-[0.14em] text-accent/80">
                  CWV 99+
                </span>
                <span className="pointer-events-none absolute bottom-3 left-3.5 font-mono text-[10px] tracking-[0.14em] text-faint">
                  {resumeCv.location.toUpperCase()}
                </span>
                <span className="pointer-events-none absolute right-3.5 bottom-3 font-mono text-[10px] tracking-[0.14em] text-muted">
                  60 FPS MOTION
                </span>

                {/* Animated precision orbital schematic */}
                <svg
                  viewBox="0 0 240 240"
                  className="h-44 w-44 text-fg"
                  aria-hidden="true"
                >
                  {/* Outer static measurement ring */}
                  <circle
                    cx="120"
                    cy="120"
                    r="96"
                    fill="none"
                    stroke="var(--color-line)"
                    strokeWidth="1"
                  />
                  {/* Crosshair ticks */}
                  <line
                    x1="120"
                    y1="14"
                    x2="120"
                    y2="34"
                    stroke="var(--color-line)"
                    strokeWidth="1"
                  />
                  <line
                    x1="120"
                    y1="206"
                    x2="120"
                    y2="226"
                    stroke="var(--color-line)"
                    strokeWidth="1"
                  />
                  <line
                    x1="14"
                    y1="120"
                    x2="34"
                    y2="120"
                    stroke="var(--color-line)"
                    strokeWidth="1"
                  />
                  <line
                    x1="206"
                    y1="120"
                    x2="226"
                    y2="120"
                    stroke="var(--color-line)"
                    strokeWidth="1"
                  />

                  {/* Rotating dashed orbital ring */}
                  <motion.g
                    style={{ originX: "120px", originY: "120px" }}
                    animate={inView ? { rotate: 360 } : { rotate: 0 }}
                    transition={
                      inView
                        ? { duration: 28, repeat: Infinity, ease: "linear" }
                        : { duration: 0 }
                    }
                  >
                    <circle
                      cx="120"
                      cy="120"
                      r="74"
                      fill="none"
                      stroke="var(--color-accent)"
                      strokeWidth="1.25"
                      strokeDasharray="6 8"
                      strokeOpacity="0.65"
                    />
                    <circle
                      cx="120"
                      cy="46"
                      r="4"
                      fill="var(--color-accent)"
                    />
                    <circle
                      cx="194"
                      cy="120"
                      r="3"
                      fill="var(--color-fg)"
                    />
                  </motion.g>

                  {/* Counter-rotating inner geometric ring */}
                  <motion.g
                    style={{ originX: "120px", originY: "120px" }}
                    animate={inView ? { rotate: -360 } : { rotate: 0 }}
                    transition={
                      inView
                        ? { duration: 20, repeat: Infinity, ease: "linear" }
                        : { duration: 0 }
                    }
                  >
                    <circle
                      cx="120"
                      cy="120"
                      r="48"
                      fill="none"
                      stroke="var(--color-fg)"
                      strokeWidth="1"
                      strokeDasharray="24 14"
                      strokeOpacity="0.35"
                    />
                    <circle
                      cx="72"
                      cy="120"
                      r="3"
                      fill="var(--color-accent)"
                    />
                  </motion.g>

                  {/* Center core badge */}
                  <circle
                    cx="120"
                    cy="120"
                    r="24"
                    fill="var(--color-surface)"
                    stroke="var(--color-accent)"
                    strokeWidth="1.25"
                  />
                  <text
                    x="120"
                    y="124"
                    textAnchor="middle"
                    className="fill-accent font-mono text-[11px] font-medium tracking-[0.14em]"
                  >
                    NMA.
                  </text>
                </svg>
              </div>

              {/* 3-Column Authentic Metrics Grid */}
              <div className="grid grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-bg/50">
                <div className="p-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    Experience
                  </p>
                  <p className="mt-1 font-mono text-xl font-medium tracking-tight text-fg">
                    04<span className="text-accent">+</span>{" "}
                    <span className="text-xs font-normal text-muted">Yrs</span>
                  </p>
                </div>
                <div className="p-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    Projects
                  </p>
                  <p className="mt-1 font-mono text-xl font-medium tracking-tight text-fg">
                    {projects.items.length}
                    <span className="text-accent">+</span>{" "}
                    <span className="text-xs font-normal text-muted">Live</span>
                  </p>
                </div>
                <div className="p-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    Toolkit
                  </p>
                  <p className="mt-1 font-mono text-xl font-medium tracking-tight text-fg">
                    {totalSkillsCount}
                    <span className="text-accent">+</span>{" "}
                    <span className="text-xs font-normal text-muted">Tech</span>
                  </p>
                </div>
              </div>

              {/* Core Stack Pills + Direct Archive Link */}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {CORE_STACK.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-line bg-bg/60 px-2.5 py-1 font-mono text-[11px] text-muted transition-colors hover:border-accent/50 hover:text-fg"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-line/80 pt-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  Selected Archive
                </span>
                <Link
                  href="/projects"
                  className="group inline-flex items-center gap-1.5 font-mono text-xs text-fg transition-colors hover:text-accent"
                >
                  <span>Explore all builds</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 ease-out-expo group-hover:translate-x-1 text-accent"
                  >
                    →
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        data-hero-cue
        aria-hidden
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
      >
        <span className="eyebrow">Scroll</span>
        <span className="relative h-10 w-px overflow-hidden bg-line">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-accent"
            animate={inView ? { y: ["-100%", "200%"] } : { y: "-100%" }}
            transition={
              inView
                ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0 }
            }
          />
        </span>
      </div>
    </section>
  );
}
