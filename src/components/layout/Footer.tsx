"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Momo_Trust_Display } from "next/font/google";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/lenis";
import { footerLinks, nav, resumeCv, site, socials } from "@/data/content";

const momo = Momo_Trust_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-momo",
});

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const isHome = pathname === "/";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOK, () => {
        gsap.fromTo(
          "[data-footer-rule]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top 95%",
              end: "top 65%",
              scrub: 0.6,
            },
          },
        );

        gsap.fromTo(
          "[data-footer-wordmark]",
          { yPercent: 28, opacity: 0.4 },
          {
            yPercent: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top 95%",
              end: "bottom bottom",
              scrub: 0.6,
            },
          },
        );
      });
    },
    { scope: root },
  );

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (href.startsWith("#") && isHome) {
      e.preventDefault();
      scrollToTarget(href, href === "#home" ? 0 : -64);
    }
  };

  return (
    <footer
      ref={root}
      className="relative overflow-hidden bg-bg text-fg"
    >
      {/* Top animated hairline divider */}
      <div aria-hidden="true" className="h-px w-full bg-line/35">
        <div
          data-footer-rule
          className="h-full w-full origin-left bg-line will-motion"
        />
      </div>

      {/* Subtle ambient lime glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 -z-10 h-96 w-[min(90vw,56rem)] -translate-x-1/2 rounded-full bg-accent/4.5 blur-3xl"
      />

      <div className="container-x pt-14 pb-10 sm:pt-16 sm:pb-12 lg:pt-20">
        {/* Main architectural footer grid */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Col 1: Brand Identity + Status (lg:col-span-4) */}
          <div className="flex flex-col items-start justify-between gap-6 sm:col-span-2 lg:col-span-4">
            <div>
              <Link
                href="/#home"
                onClick={(e) => handleNavClick(e, "#home")}
                className="inline-flex items-center font-mono text-base uppercase tracking-[0.2em] text-fg"
              >
                {site.brand}
                <span className="text-accent">.</span>
              </Link>

              <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted text-pretty">
                Frontend &amp; Full-Stack Web Developer crafting fast, accessible,
                and motion-refined web experiences with React, Next.js, TypeScript,
                and WordPress.
              </p>
            </div>

            <div className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              <span>{resumeCv.location} · Open to work</span>
            </div>
          </div>

          {/* Col 2 & Col 3: Sitemap & Connect — 2-col side-by-side on mobile, separate cols on lg */}
          <div className="grid grid-cols-2 gap-6 sm:col-span-2 lg:col-span-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                Navigation
              </p>
              <ul className="mt-4 flex flex-col gap-2 text-sm">
                {nav.map((item) => {
                  const resolvedHref =
                    item.href.startsWith("#") && !isHome
                      ? `/${item.href}`
                      : item.href;
                  return (
                    <li key={item.label}>
                      <Link
                        href={resolvedHref}
                        onClick={(e) => handleNavClick(e, item.href)}
                        className="inline-flex min-h-8 items-center text-muted transition-colors hover:text-accent"
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <Link
                    href={site.resume}
                    className="inline-flex min-h-8 items-center text-muted transition-colors hover:text-accent"
                  >
                    Resume / CV
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                Connect
              </p>
              <ul className="mt-4 flex flex-col gap-2 text-sm">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex min-h-8 items-center gap-1.5 text-muted transition-colors hover:text-accent"
                    >
                      <span>{s.label}</span>
                      <span
                        aria-hidden="true"
                        className="font-mono text-xs text-faint transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                      >
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href={site.resumePdf}
                    download
                    className="group inline-flex min-h-8 items-center gap-1.5 text-muted transition-colors hover:text-accent"
                  >
                    <span>Download CV</span>
                    <span
                      aria-hidden="true"
                      className="font-mono text-xs text-faint group-hover:text-accent"
                    >
                      ↓
                    </span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Col 4: Direct Contact + Back to Top (sm:col-span-2 lg:col-span-4) */}
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-line bg-surface/50 p-5 sm:col-span-2 lg:col-span-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                Direct Contact
              </p>
              <div className="mt-3 flex flex-col gap-1.5">
                <a
                  href={`mailto:${site.email}`}
                  className="inline-flex min-h-9 items-center text-sm font-medium text-fg underline decoration-line underline-offset-6 transition-colors hover:text-accent hover:decoration-accent sm:text-base break-all"
                >
                  {site.email}
                </a>
                <a
                  href={`tel:${site.phone.replace(/\s/g, "")}`}
                  className="inline-flex min-h-8 items-center font-mono text-xs text-muted transition-colors hover:text-accent sm:text-sm"
                >
                  {site.phone}
                </a>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-line/80 pt-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                Back to top
              </span>
              <button
                type="button"
                onClick={() => scrollToTarget(0, 0)}
                aria-label="Scroll back to top"
                className="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-bg text-fg transition-all duration-300 ease-out-expo hover:border-accent hover:bg-accent hover:text-accent-ink active:scale-95"
              >
                <span
                  aria-hidden="true"
                  className="font-mono text-sm transition-transform duration-300 ease-out-expo group-hover:-translate-y-0.5"
                >
                  ↑
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Monumental page-end wordmark stage (P3-07) */}
      <div
        aria-hidden="true"
        className="border-y border-line/60 bg-surface/25 py-5 select-none sm:py-7"
      >
        <div className="container-x overflow-hidden">
          <div
            data-footer-wordmark
            className={`${momo.className} text-center text-[clamp(3.1rem,15.2vw,14rem)] font-medium uppercase leading-[0.86] tracking-[-0.04em] text-fg/95 will-motion`}
          >
            {site.brand}
            <span className="text-accent">.</span>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Colophon Bar */}
      <div className="container-x flex flex-col items-center justify-between gap-4 py-6 text-xs text-muted sm:flex-row">
        <p className="font-mono text-[11px] tracking-[0.06em] text-muted">
          © {new Date().getFullYear()} {site.name}. All rights reserved.
        </p>

        <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em]">
          {footerLinks.map((l) => (
            <li key={l.label}>
              <Link
                href={l.href}
                className="inline-flex min-h-8 items-center text-muted transition-colors hover:text-accent"
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/data-deletion"
              className="inline-flex min-h-8 items-center text-muted transition-colors hover:text-accent"
            >
              Data Deletion
            </Link>
          </li>
          <li>
            <a
              href="/sitemap.xml"
              className="inline-flex min-h-8 items-center text-muted transition-colors hover:text-accent"
            >
              Sitemap
            </a>
          </li>
          <li>
            <a
              href="/llms.txt"
              className="inline-flex min-h-8 items-center text-muted transition-colors hover:text-accent"
            >
              LLMs.txt
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
