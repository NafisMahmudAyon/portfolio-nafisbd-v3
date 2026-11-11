"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ScrollTrigger } from "@/lib/gsap";
import { scrollToTarget } from "@/lib/lenis";
import {
  resolveSharedViewTransition,
  type SharedTransitionKind,
} from "@/lib/view-transition";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Ensures the target project card (`/projects` or `/`) or blog row (`/blog`) is
 * within the viewport during `useLayoutEffect` (before React 19.3's
 * `commitAfterMutationEffects` measures `<ViewTransition>` instances), so navigating
 * back from `/projects/[slug]` or `/blog/[slug]` always morphs the `<h1>` directly
 * into the matching item in the list.
 */
function ensureSharedItemInViewport(
  pathname: string,
  kind: SharedTransitionKind,
  slug: string,
  savedY: number | undefined,
): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  if (pathname === "/" && kind === "project") {
    ScrollTrigger.refresh();
    if (savedY !== undefined && savedY > 0) {
      scrollToTarget(savedY, 0, true);
      ScrollTrigger.update();
      return;
    }
    const projectsSec = document.getElementById("projects");
    if (projectsSec) {
      const secTop = projectsSec.getBoundingClientRect().top + window.scrollY;
      scrollToTarget(secTop + 320, 0, true);
      ScrollTrigger.update();
    }
    return;
  }

  if (savedY !== undefined) {
    scrollToTarget(savedY, 0, true);
  }

  const safeSlug = typeof CSS !== "undefined" && CSS.escape ? CSS.escape(slug) : slug;
  const selector =
    kind === "blog"
      ? `[data-blog-card="${safeSlug}"]`
      : `[data-project-card="${safeSlug}"]`;
  const itemEl = document.querySelector<HTMLElement>(selector);
  if (!itemEl) return;

  const rect = itemEl.getBoundingClientRect();
  const vh = window.innerHeight || 900;
  const inView = rect.top >= 64 && rect.bottom <= vh + 40;

  if (!inView) {
    const offset = Math.max(96, (vh - rect.height) * 0.32);
    const targetY = Math.max(0, window.scrollY + rect.top - offset);
    scrollToTarget(targetY, 0, true);
  }
}

/**
 * Route transition & scroll-restoration controller (P4-01).
 * - Coordinates React 19.3 `<ViewTransition>` (`ProjectCard` ↔ `/projects/[slug]` and
 *   `BlogIndexList` ↔ `/blog/[slug]`) by synchronously updating scroll position inside
 *   `useLayoutEffect` right before React's `afterMutation` phase measures and snapshots
 *   destination `<ViewTransition>` nodes.
 * - Uses a fixed 600ms clip-path wipe curtain for standard non-shared route changes.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();

  const prevPathRef = useRef(pathname);
  const isPopStateRef = useRef(false);
  const scrollHistoryRef = useRef<Map<string, number>>(new Map());
  const [wipeKey, setWipeKey] = useState<string | null>(null);

  // Record scroll position per pathname and detect Back/Forward popstate navigations
  useEffect(() => {
    const recordScroll = () => {
      scrollHistoryRef.current.set(window.location.pathname, window.scrollY);
    };

    const onPopState = () => {
      isPopStateRef.current = true;
    };

    window.addEventListener("scroll", recordScroll, { passive: true });
    window.addEventListener("pointerdown", recordScroll, { passive: true, capture: true });
    window.addEventListener("click", recordScroll, { passive: true, capture: true });
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("scroll", recordScroll);
      window.removeEventListener("pointerdown", recordScroll, true);
      window.removeEventListener("click", recordScroll, true);
      window.removeEventListener("popstate", onPopState);
    };
  }, []);

  // Synchronously handle route commit so View Transition snapshots see the destination at its target scrollY
  useIsomorphicLayoutEffect(() => {
    const prevPath = prevPathRef.current;
    if (prevPath === pathname) return;
    prevPathRef.current = pathname;

    const isPop = isPopStateRef.current;
    isPopStateRef.current = false;

    const { isSharedTransition, kind, slug } = resolveSharedViewTransition(
      prevPath,
      pathname,
    );

    if (!prefersReduced && !isSharedTransition) {
      queueMicrotask(() => {
        setWipeKey(`${pathname}-${Date.now()}`);
      });
    }

    const hash = window.location.hash;
    if (hash && hash.length > 1) {
      const hashTimer = window.setTimeout(() => {
        const id = decodeURIComponent(hash.slice(1));
        const target = document.getElementById(id);
        if (!target) return;
        ScrollTrigger.refresh();
        const offset = hash === "#home" ? 0 : -64;
        const y = Math.max(
          0,
          target.getBoundingClientRect().top + window.scrollY + offset,
        );
        scrollToTarget(y, 0, Boolean(prefersReduced));
        ScrollTrigger.update();
      }, 240);
      return () => window.clearTimeout(hashTimer);
    }

    // Returning from `/projects/[slug]` to `/projects` or `/`, or from `/blog/[slug]` to `/blog`
    if (
      isSharedTransition &&
      slug &&
      (pathname === "/projects" || pathname === "/" || pathname === "/blog")
    ) {
      const savedY = scrollHistoryRef.current.get(pathname);
      ensureSharedItemInViewport(pathname, kind, slug, savedY);
      const refreshTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 120);
      return () => window.clearTimeout(refreshTimer);
    }

    if (isPop) {
      const savedY = scrollHistoryRef.current.get(pathname) ?? 0;
      ScrollTrigger.refresh();
      scrollToTarget(savedY, 0, true);
      ScrollTrigger.update();
      return;
    }

    // Standard forward navigation (including `/projects` → `/projects/[slug]` and `/blog` → `/blog/[slug]`):
    // Scroll to top synchronously BEFORE React's afterMutation ViewTransition measurement runs!
    scrollToTarget(0, 0, true);

    const refreshTimer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    return () => window.clearTimeout(refreshTimer);
  }, [pathname, prefersReduced]);

  return (
    <>
      <AnimatePresence mode="wait">
        {wipeKey && !prefersReduced && (
          <motion.div
            key={wipeKey}
            aria-hidden="true"
            initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 100% 0%)" }}
            exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            onAnimationComplete={() => setWipeKey(null)}
            className="pointer-events-none fixed inset-0 z-[55] border-b border-accent/40 bg-surface will-motion"
          />
        )}
      </AnimatePresence>
      {children}
    </>
  );
}
