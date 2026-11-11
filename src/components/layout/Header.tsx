"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { lockScroll, scrollToTarget, unlockScroll } from "@/lib/lenis";
import { nav, site, socials } from "@/data/content";
import { cn, pad } from "@/lib/utils";

const SECTION_INDEX: Record<string, string> = {
  about: "01",
  skills: "02",
  projects: "03",
  experience: "04",
  contact: "05",
};

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);

  // Deterministic active-section boundary tracking + scrolled surface state (P1-04, P2-04)
  useEffect(() => {
    const syncActiveSection = () => {
      if (!isHome) return;
      const doc = document.documentElement;
      const atBottom =
        window.innerHeight + window.scrollY >= doc.scrollHeight - 48;

      if (atBottom) {
        setActive((prev) => (prev === "contact" ? prev : "contact"));
        return;
      }

      const probeY = window.innerHeight * 0.36;
      let nextId = "home";
      for (const item of nav) {
        if (!item.id) continue;
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= probeY) {
          nextId = item.id;
        }
      }
      setActive((prev) => (prev === nextId ? prev : nextId));
    };

    const rafId = window.requestAnimationFrame(syncActiveSection);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onRefresh: syncActiveSection,
        onUpdate: (self) => {
          const y = self.scroll();

          setScrolled((prev) => {
            const next = y > 24;
            return prev === next ? prev : next;
          });

          syncActiveSection();
        },
      });
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [isHome]);

  // Lock page scroll while mobile menu is open — hardened against iOS Safari scroll bleed (P2-03)
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    if (!open) {
      unlockScroll();
      body.style.overflow = "";
      html.style.overscrollBehavior = "";
      return;
    }

    lockScroll();
    body.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";

    let touchStartY = 0;

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      const scroller = target?.closest<HTMLElement>("[data-menu-scroll]");
      if (!scroller) {
        e.preventDefault();
        return;
      }

      const canScroll = scroller.scrollHeight > scroller.clientHeight + 1;
      if (!canScroll) {
        e.preventDefault();
        return;
      }

      const currentY = e.touches[0]?.clientY ?? touchStartY;
      const deltaY = currentY - touchStartY;
      const atTop = scroller.scrollTop <= 0 && deltaY > 0;
      const atBottom =
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1 &&
        deltaY < 0;

      if (atTop || atBottom) {
        e.preventDefault();
      }
    };

    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: false });

    return () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
      unlockScroll();
      body.style.overflow = "";
      html.style.overscrollBehavior = "";
    };
  }, [open]);

  // Focus trap + Escape key handler + focus restoration (P1-04, P2-03)
  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        menuBtnRef.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;
    const focusTimer = window.setTimeout(() => {
      const firstLink = menuPanelRef.current?.querySelector<HTMLElement>("a, button");
      firstLink?.focus();
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }

      if (e.key !== "Tab") return;

      const panelLinks = Array.from(
        menuPanelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );
      const focusables = [
        ...(menuBtnRef.current ? [menuBtnRef.current] : []),
        ...panelLinks,
      ];
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const current = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (current === first || !focusables.includes(current!)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (current === last || !focusables.includes(current!)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    if (href.startsWith("#") && isHome) {
      // Wait a tick so scroll-lock is released before programmatic scroll;
      // offset -64 lands section headings cleanly below the header.
      window.setTimeout(() => scrollToTarget(href, href === "#home" ? 0 : -64), 30);
    }
  };

  const isNavItemActive = (item: (typeof nav)[number]): boolean => {
    if (item.href === "/blog") return pathname.startsWith("/blog");
    if (pathname.startsWith("/projects") && item.id === "projects") return true;
    return isHome && Boolean(item.id) && active === item.id;
  };

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-[background-color,backdrop-filter,border-color] duration-500 ease-out-expo",
          scrolled || open
            ? "border-b border-line bg-bg/90 backdrop-blur-xl"
            : "border-b border-transparent bg-bg/60 backdrop-blur-md",
        )}
      >
        <div className="container-x flex h-16 items-center justify-between md:h-20">
          <div className="flex items-center gap-3.5">
            <Link
              href="/#home"
              onClick={(e) => {
                if (isHome) {
                  e.preventDefault();
                  go("#home");
                } else {
                  setOpen(false);
                }
              }}
              className="inline-flex min-h-11 items-center font-mono text-sm uppercase tracking-[0.18em]"
              aria-label={`${site.brand} — home`}
            >
              {site.brand}
              <span className="text-accent">.</span>
            </Link>
            {isHome && SECTION_INDEX[active] && (
              <span
                aria-hidden="true"
                className="hidden items-center gap-1.5 rounded-full border border-line/80 bg-surface/60 px-2.5 py-0.5 font-mono text-[11px] tracking-[0.14em] sm:inline-flex"
              >
                <span className="text-accent">{SECTION_INDEX[active]}</span>
                <span className="text-faint">/</span>
                <span className="text-muted">05</span>
              </span>
            )}
          </div>

          <nav aria-label="Primary" className="hidden items-center gap-6 xl:gap-7 lg:flex">
            {nav.map((n) => {
              const itemActive = isNavItemActive(n);
              const resolvedHref = n.href.startsWith("#") && !isHome ? `/${n.href}` : n.href;

              return (
                <Link
                  key={n.label}
                  href={resolvedHref}
                  onClick={(e) => {
                    if (n.href.startsWith("#") && isHome) {
                      e.preventDefault();
                      go(n.href);
                    }
                  }}
                  aria-current={itemActive ? (n.href.startsWith("/") ? "page" : "true") : undefined}
                  className={cn(
                    "group relative inline-flex min-h-11 items-center text-sm transition-colors",
                    itemActive ? "text-fg" : "text-muted hover:text-fg",
                  )}
                >
                  {n.label}
                  <span
                    className={cn(
                      "absolute inset-x-0 bottom-1.5 h-px origin-left bg-accent transition-transform duration-500 ease-out-expo",
                      itemActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                    )}
                  />
                </Link>
              );
            })}
            <Link
              href={site.resume}
              aria-current={pathname === "/resume" ? "page" : undefined}
              className={cn(
                "group inline-flex min-h-11 items-center gap-1.5 rounded-full border bg-surface/60 px-5 py-2 text-sm font-medium transition-colors active:scale-95",
                pathname === "/resume"
                  ? "border-accent text-accent"
                  : "border-line text-fg hover:border-accent hover:text-accent",
              )}
            >
              <span>Resume</span>
              <span
                aria-hidden="true"
                className="font-mono text-xs text-muted transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
              >
                ↗
              </span>
            </Link>
          </nav>

          <button
            ref={menuBtnRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="relative grid h-11 w-11 place-items-center rounded-full border border-transparent transition-colors hover:border-line active:scale-95 lg:hidden"
          >
            <span
              className={cn(
                "absolute h-px w-5 bg-fg transition-transform duration-500 ease-out-expo",
                open ? "rotate-45" : "-translate-y-[4px]",
              )}
            />
            <span
              className={cn(
                "absolute h-px w-5 bg-fg transition-transform duration-500 ease-out-expo",
                open ? "-rotate-45" : "translate-y-[4px]",
              )}
            />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="mobile-menu-backdrop"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
            />
            <motion.div
              key="mobile-menu-panel"
              ref={menuPanelRef}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              data-lenis-prevent
              initial={{ clipPath: "inset(0 0 100% 0)" }}
              animate={{ clipPath: "inset(0 0 0% 0)" }}
              exit={{ clipPath: "inset(0 0 100% 0)" }}
              transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
              className="fixed inset-0 z-40 flex flex-col bg-bg pt-20 lg:hidden"
            >
              <nav
                aria-label="Mobile"
                data-menu-scroll
                className="container-x flex flex-1 flex-col overflow-y-auto overscroll-contain pt-4 pb-[max(2rem,env(safe-area-inset-bottom))]"
              >
                <ul className="my-auto flex flex-col gap-0.5 py-4">
                  {nav.map((n, i) => {
                    const itemActive = isNavItemActive(n);
                    const resolvedHref =
                      n.href.startsWith("#") && !isHome ? `/${n.href}` : n.href;

                    return (
                      <li key={n.label} className="mask">
                        <motion.div
                          initial={{ y: "110%" }}
                          animate={{ y: 0 }}
                          exit={{ y: "110%" }}
                          transition={{
                            delay: 0.14 + i * 0.055,
                            duration: 0.72,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                        >
                          <Link
                            href={resolvedHref}
                            onClick={(e) => {
                              if (n.href.startsWith("#") && isHome) {
                                e.preventDefault();
                              }
                              go(n.href);
                            }}
                            aria-current={
                              itemActive ? (n.href.startsWith("/") ? "page" : "true") : undefined
                            }
                            className={cn(
                              "group flex min-h-12 items-baseline justify-between gap-4 border-b border-line/40 py-2.5 text-3xl font-medium tracking-[-0.03em] transition-colors sm:min-h-14 sm:text-5xl",
                              itemActive ? "text-accent" : "text-fg hover:text-accent",
                            )}
                          >
                            <span className="flex items-baseline gap-4">
                              <span
                                className={cn(
                                  "font-mono text-xs",
                                  itemActive ? "text-accent" : "text-muted",
                                )}
                              >
                                {pad(i + 1)}
                              </span>
                              <span>{n.label}</span>
                            </span>
                            <span
                              aria-hidden="true"
                              className={cn(
                                "font-mono text-sm transition-transform duration-300 ease-out-expo group-hover:translate-x-1",
                                itemActive ? "text-accent" : "text-faint",
                              )}
                            >
                              →
                            </span>
                          </Link>
                        </motion.div>
                      </li>
                    );
                  })}
                </ul>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ delay: 0.45, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="mt-4 flex flex-col gap-4 border-t border-line pt-5 text-sm text-muted"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <a
                      href={`mailto:${site.email}`}
                      className="inline-flex min-h-11 items-center transition-colors hover:text-fg"
                    >
                      {site.email}
                    </a>
                    <Link
                      href={site.resume}
                      onClick={() => setOpen(false)}
                      aria-current={pathname === "/resume" ? "page" : undefined}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 font-medium text-accent transition-colors hover:border-accent active:scale-95"
                    >
                      <span>Resume</span>
                      <span aria-hidden="true">↗</span>
                    </Link>
                  </div>
                  <ul className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs uppercase tracking-[0.14em]">
                    {socials.map((s) => (
                      <li key={s.label}>
                        <a
                          href={s.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-accent"
                        >
                          {s.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
