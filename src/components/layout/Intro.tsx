"use client";

import { useCallback, useRef, useState } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { site } from "@/data/content";

export const HERO_REVEAL_EVENT = "nafisbd:intro-reveal";

declare global {
  interface Window {
    __nafisbdIntroState?: "running" | "revealed";
  }
}

function notifyHeroReveal() {
  if (typeof window === "undefined") return;
  if (window.__nafisbdIntroState === "revealed") return;
  window.__nafisbdIntroState = "revealed";
  window.dispatchEvent(new CustomEvent(HERO_REVEAL_EVENT));
}

/**
 * Engaging studio homepage loader (`/` only).
 * - Renders from frame 0 on `/` so the underlying Hero never flashes before the loader.
 * - Uses `useGSAP` (layout effect) so it initializes synchronously before `Hero`'s `useGSAP`
 *   and before the browser's first paint.
 * - Counts 000 -> 100% while fonts/layout settle, then wipes upward via `clip-path`
 *   and dispatches `HERO_REVEAL_EVENT` so `Hero.tsx` starts its letter-by-letter
 *   entrance animation right as the curtain lifts.
 * - Skipped immediately under `prefers-reduced-motion: reduce` or `?skipIntro`.
 * - Skippable at any moment via click or Escape/Space/Enter.
 */
export function Intro() {
  const [dismissed, setDismissed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const dismiss = useCallback(() => {
    tlRef.current?.kill();
    tlRef.current = null;
    notifyHeroReveal();
    setDismissed(true);
  }, []);

  useGSAP(
    () => {
      if (typeof window === "undefined") return;

      const reduce = window.matchMedia(MQ.motionReduced).matches;
      const skipParam = new URLSearchParams(window.location.search).has("skipIntro");

      if (reduce || skipParam || !rootRef.current) {
        notifyHeroReveal();
        const id = window.requestAnimationFrame(() => setDismissed(true));
        return () => window.cancelAnimationFrame(id);
      }

      window.__nafisbdIntroState = "running";
      const el = rootRef.current;
      const counter = { val: 0 };

      const tl = gsap.timeline({
        defaults: { ease: "expo.out" },
        onComplete: () => {
          notifyHeroReveal();
          setDismissed(true);
        },
      });
      tlRef.current = tl;

      tl.fromTo(
        "[data-intro-meta]",
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.38, stagger: 0.05 },
        0,
      )
        .fromTo(
          "[data-intro-char]",
          { yPercent: 110, scale: 0.4, opacity: 0, transformOrigin: "50% 100%" },
          {
            yPercent: 0,
            scale: 1,
            opacity: 1,
            duration: 0.52,
            stagger: 0.035,
            ease: "expo.out",
          },
          0.04,
        )
        .fromTo(
          "[data-intro-dot]",
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.34, ease: "back.out(2.2)" },
          0.32,
        )
        .fromTo(
          "[data-intro-bar]",
          { scaleX: 0, transformOrigin: "left center" },
          { scaleX: 1, duration: 0.82, ease: "power2.inOut" },
          0.05,
        )
        .to(
          counter,
          {
            val: 100,
            duration: 0.82,
            ease: "power2.inOut",
            onUpdate: () => {
              const v = Math.round(counter.val);
              if (countRef.current) {
                countRef.current.textContent = String(v).padStart(3, "0");
              }
              if (statusRef.current) {
                if (v < 45) statusRef.current.textContent = "Initializing interface";
                else if (v < 90) statusRef.current.textContent = "Loading typography & motion";
                else statusRef.current.textContent = "Ready";
              }
            },
          },
          0.05,
        )
        .call(
          () => {
            // Trigger Hero letter-by-letter entrance right as the curtain begins lifting
            notifyHeroReveal();
          },
          [],
          0.9,
        )
        .to(
          el,
          {
            clipPath: "inset(0% 0% 100% 0%)",
            duration: 0.56,
            ease: "power4.inOut",
          },
          0.86,
        );

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
          dismiss();
        }
      };

      window.addEventListener("keydown", onKeyDown);

      return () => {
        window.removeEventListener("keydown", onKeyDown);
      };
    },
    { scope: rootRef },
  );

  if (dismissed) return null;

  const brandChars = Array.from(site.brand.toUpperCase());

  return (
    <div
      ref={rootRef}
      data-intro-loader
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      onClick={dismiss}
      style={{ clipPath: "inset(0% 0% 0% 0%)" }}
      className="fixed inset-0 z-120 flex cursor-pointer select-none flex-col justify-between bg-bg px-[clamp(1.25rem,4vw,3.5rem)] py-8 will-motion"
    >
      {/* Subtle background grid matching Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(to right, var(--color-line) 1px, transparent 1px)",
          backgroundSize: "calc(100% / 6) 100%",
        }}
      />

      <div
        data-intro-meta
        className="container-x relative flex items-center justify-between font-mono text-xs uppercase tracking-[0.16em] text-muted"
      >
        <span className="flex items-center gap-2.5">
          <span className="inline-block h-2 w-2 rounded-full bg-accent animate-pulse" />
          <span ref={statusRef}>Initializing interface</span>
        </span>
        <span className="text-muted">Click or Esc to skip</span>
      </div>

      <div className="container-x relative">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p
              data-intro-meta
              className="eyebrow mb-3 flex items-center gap-3"
            >
              <span className="h-px w-8 bg-accent" />
              {site.name} — Portfolio
            </p>
            <div className="mask inline-flex items-baseline">
              <span className="inline-flex font-mono text-[clamp(2.5rem,7vw,5.5rem)] font-medium uppercase leading-none tracking-[0.12em] text-fg">
                {brandChars.map((ch, idx) => (
                  <span
                    key={`${ch}-${idx}`}
                    data-intro-char
                    className="inline-block origin-bottom will-motion"
                  >
                    {ch}
                  </span>
                ))}
              </span>
              <span
                data-intro-dot
                className="ml-1.5 inline-block h-3 w-3 rounded-full bg-accent md:h-4 md:w-4"
              />
            </div>
          </div>

          <div
            data-intro-meta
            className="font-mono text-[clamp(2rem,5vw,3.75rem)] font-medium leading-none tracking-tight text-fg tabular-nums"
          >
            <span ref={countRef}>000</span>
            <span className="text-accent">%</span>
          </div>
        </div>

        {/* Full-width progress track */}
        <div className="mt-8 h-px w-full overflow-hidden bg-line">
          <div
            data-intro-bar
            className="h-full w-full bg-accent"
          />
        </div>
      </div>

      <div
        data-intro-meta
        className="container-x relative flex items-center justify-between font-mono text-xs uppercase tracking-[0.14em] text-muted"
      >
        <span>{site.name}</span>
        <span>Frontend &amp; Full-Stack Engineer</span>
      </div>
    </div>
  );
}
