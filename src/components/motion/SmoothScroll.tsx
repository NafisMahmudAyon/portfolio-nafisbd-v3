"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { scrollToTarget, setLenis } from "@/lib/lenis";

/**
 * Lenis smooth scroll driven by GSAP's ticker so ScrollTrigger and Lenis
 * share a single rAF loop (no jitter, no double-ticking).
 * Also manages debounced `ScrollTrigger.refresh()` after web fonts settle,
 * images finish loading, or the viewport resizes / rotates (P1-06), and
 * honours `#hash` anchors on load and route transitions with header offset (P3-09).
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    let refreshTimer: number | null = null;
    const scheduleRefresh = (delay = 140) => {
      if (refreshTimer !== null) {
        window.clearTimeout(refreshTimer);
      }
      refreshTimer = window.setTimeout(() => {
        refreshTimer = null;
        ScrollTrigger.refresh();
      }, delay);
    };

    // 1. Refresh once web fonts finish loading
    let cancelled = false;
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) scheduleRefresh(60);
        })
        .catch(() => {});
    }

    // 2. Refresh when lazy/above-the-fold images finish decoding/loading
    const onCapturedLoad = (e: Event) => {
      if (e.target instanceof HTMLImageElement) {
        scheduleRefresh(160);
      }
    };
    document.addEventListener("load", onCapturedLoad, true);

    // 3. Debounced window resize & orientationchange refresh
    const onResize = () => scheduleRefresh(180);
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("orientationchange", onResize, { passive: true });

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      return () => {
        cancelled = true;
        if (refreshTimer !== null) window.clearTimeout(refreshTimer);
        document.removeEventListener("load", onCapturedLoad, true);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("orientationchange", onResize);
      };
    }

    const lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    setLenis(lenis);

    // Keep Lenis scroll limit synced whenever ScrollTrigger creates/updates pin spacers
    const syncLenisDimensions = () => lenis.resize();
    ScrollTrigger.addEventListener("refresh", syncLenisDimensions);

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      cancelled = true;
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      document.removeEventListener("load", onCapturedLoad, true);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      ScrollTrigger.removeEventListener("refresh", syncLenisDimensions);
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, []);

  // Honour #hash on initial load, route changes to /#section, and hashchange events (P3-09)
  useEffect(() => {
    const alignToHash = (immediate: boolean) => {
      const hash = window.location.hash;
      if (!hash || hash.length < 2) return;

      const id = decodeURIComponent(hash.slice(1));
      const target = document.getElementById(id);
      if (!target) return;

      // Refresh ScrollTrigger first so pinned sections (#projects) have final spacer heights
      ScrollTrigger.refresh();
      const offset = hash === "#home" ? 0 : -64;
      const targetY = Math.max(
        0,
        target.getBoundingClientRect().top + window.scrollY + offset,
      );
      scrollToTarget(targetY, 0, immediate);
      ScrollTrigger.update();
    };

    const initialTimer = window.setTimeout(() => alignToHash(true), 160);
    const onHashChange = () => {
      window.requestAnimationFrame(() => alignToHash(false));
    };
    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.clearTimeout(initialTimer);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [pathname]);

  return <>{children}</>;
}
