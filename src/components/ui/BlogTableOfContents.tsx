"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import type { TocHeading } from "@/components/ui/MarkdownBody";
import { scrollToTarget } from "@/lib/lenis";
import { cn } from "@/lib/utils";

type BlogTableOfContentsProps = {
  headings: TocHeading[];
};

type ViewportState = {
  activeId: string;
  visibleIds: string[];
  passedIds: string[];
  progress: number;
};

/**
 * Sticky "On this page" Table of Contents with real-time viewport scroll-spy,
 * spring-driven active rail indicator, shared-layout active pill, and Lenis smooth-scroll.
 */
export function BlogTableOfContents({ headings }: BlogTableOfContentsProps) {
  const prefersReducedMotion = useReducedMotion();
  const [state, setState] = useState<ViewportState>(() => ({
    activeId: headings[0]?.id ?? "",
    visibleIds: headings[0]?.id ? [headings[0].id] : [],
    passedIds: [],
    progress: 0,
  }));

  const listRef = useRef<HTMLUListElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Map<string, HTMLLIElement>>(new Map());
  const clickLockIdRef = useRef<string | null>(null);
  const clickLockTimerRef = useRef<number | null>(null);

  // Spring-animated vertical rail indicator bounds (top Y and height in px)
  const springConfig = { stiffness: 340, damping: 32, mass: 0.28 };
  const indicatorY = useSpring(0, springConfig);
  const indicatorHeight = useSpring(28, springConfig);
  const dotY = useSpring(12, springConfig);

  // Measure and update viewport scroll-spy state
  useEffect(() => {
    if (headings.length === 0) return;

    let rafId: number | null = null;

    const computeScrollSpy = () => {
      rafId = null;
      const vh = window.innerHeight;
      const scrollY = window.scrollY;

      // Reading trigger line (~26% from top of viewport, below sticky header)
      const triggerLine = Math.min(220, Math.max(116, vh * 0.26));
      const viewportTop = 88;
      const viewportBottom = vh * 0.82;

      // Calculate overall article reading progress
      const prose = document.querySelector<HTMLElement>(".prose-site");
      let progress = 0;
      if (prose) {
        const rect = prose.getBoundingClientRect();
        const totalScrollable = Math.max(1, rect.height - vh * 0.55);
        const scrolled = -rect.top + triggerLine;
        progress = Math.min(1, Math.max(0, scrolled / totalScrollable));
      }

      // Collect live DOM positions of all headings
      const elements: { id: string; top: number; bottom: number }[] = [];
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        elements.push({ id: h.id, top: r.top, bottom: r.bottom });
      }

      if (elements.length === 0) return;

      // Respect temporary optimistic lock right after user clicks a TOC link
      if (clickLockIdRef.current) {
        const lockedId = clickLockIdRef.current;
        const lockedIdx = elements.findIndex((e) => e.id === lockedId);
        const passedIds =
          lockedIdx > 0 ? elements.slice(0, lockedIdx).map((e) => e.id) : [];
        setState({
          activeId: lockedId,
          visibleIds: [lockedId],
          passedIds,
          progress,
        });
        return;
      }

      // Determine primary active heading (`activeId`)
      const nearPageBottom =
        vh + scrollY >= document.documentElement.scrollHeight - 40 ||
        progress >= 0.985;

      let activeIdx = 0;
      if (nearPageBottom) {
        activeIdx = elements.length - 1;
      } else {
        for (let i = 0; i < elements.length; i++) {
          if (elements[i].top <= triggerLine) {
            activeIdx = i;
          } else {
            break;
          }
        }
      }

      const activeId = elements[activeIdx]?.id ?? elements[0].id;

      // Determine all sections/headings currently visible in the viewport reading band
      const visibleSet = new Set<string>([activeId]);
      for (let i = 0; i < elements.length; i++) {
        const current = elements[i];
        const nextTop =
          i + 1 < elements.length
            ? elements[i + 1].top
            : (prose?.getBoundingClientRect().bottom ?? current.bottom + 320);

        // Heading itself is visible in the reading band
        const headingInView =
          current.bottom >= viewportTop && current.top <= viewportBottom;
        // Or its section body overlaps the central reading band
        const sectionInView =
          current.top <= triggerLine && nextTop >= viewportTop + 32;

        if (headingInView || sectionInView) {
          visibleSet.add(current.id);
        }
      }

      const visibleIds = headings
        .map((h) => h.id)
        .filter((id) => visibleSet.has(id));

      const firstActiveIdx = elements.findIndex((e) =>
        visibleSet.has(e.id),
      );
      const passedIds =
        firstActiveIdx > 0
          ? elements.slice(0, firstActiveIdx).map((e) => e.id)
          : [];

      setState((prev) => {
        const sameActive = prev.activeId === activeId;
        const sameProgress = Math.abs(prev.progress - progress) < 0.005;
        const sameVisible =
          prev.visibleIds.length === visibleIds.length &&
          prev.visibleIds.every((id, idx) => id === visibleIds[idx]);
        const samePassed =
          prev.passedIds.length === passedIds.length &&
          prev.passedIds.every((id, idx) => id === passedIds[idx]);

        if (sameActive && sameProgress && sameVisible && samePassed) {
          return prev;
        }
        return { activeId, visibleIds, passedIds, progress };
      });
    };

    const scheduleCompute = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(computeScrollSpy);
    };

    scheduleCompute();
    window.addEventListener("scroll", scheduleCompute, { passive: true });
    window.addEventListener("resize", scheduleCompute, { passive: true });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (clickLockTimerRef.current !== null) {
        window.clearTimeout(clickLockTimerRef.current);
      }
      window.removeEventListener("scroll", scheduleCompute);
      window.removeEventListener("resize", scheduleCompute);
    };
  }, [headings]);

  // Sync the spring-animated rail bar & active dot to the DOM geometry of active TOC items
  const syncRailGeometry = useCallback(() => {
    const idsToCover =
      state.visibleIds.length > 0
        ? state.visibleIds
        : state.activeId
          ? [state.activeId]
          : [];

    if (idsToCover.length === 0) return;

    const firstEl = itemRefs.current.get(idsToCover[0]);
    const lastEl = itemRefs.current.get(idsToCover[idsToCover.length - 1]);
    const activeEl = itemRefs.current.get(state.activeId) ?? firstEl;

    if (!firstEl || !lastEl || !activeEl) return;

    const top = firstEl.offsetTop + 4;
    const bottom = lastEl.offsetTop + lastEl.offsetHeight - 4;
    const height = Math.max(20, bottom - top);
    const activeCenterY = activeEl.offsetTop + activeEl.offsetHeight / 2 - 3;

    if (prefersReducedMotion) {
      indicatorY.jump(top);
      indicatorHeight.jump(height);
      dotY.jump(activeCenterY);
    } else {
      indicatorY.set(top);
      indicatorHeight.set(height);
      dotY.set(activeCenterY);
    }

    // Keep the active TOC item visible inside the sticky scroll container if it overflows
    const container = scrollContainerRef.current;
    if (container && container.scrollHeight > container.clientHeight) {
      const targetScrollTop =
        activeEl.offsetTop -
        container.clientHeight / 2 +
        activeEl.offsetHeight / 2;
      container.scrollTo({
        top: Math.max(0, targetScrollTop),
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  }, [
    dotY,
    indicatorHeight,
    indicatorY,
    prefersReducedMotion,
    state.activeId,
    state.visibleIds,
  ]);

  useEffect(() => {
    syncRailGeometry();
    window.addEventListener("resize", syncRailGeometry, { passive: true });
    return () => window.removeEventListener("resize", syncRailGeometry);
  }, [syncRailGeometry]);

  const handleSelectHeading = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (!target) return;

    if (clickLockTimerRef.current !== null) {
      window.clearTimeout(clickLockTimerRef.current);
    }
    clickLockIdRef.current = id;
    clickLockTimerRef.current = window.setTimeout(() => {
      clickLockIdRef.current = null;
      clickLockTimerRef.current = null;
    }, 950);

    const idx = headings.findIndex((h) => h.id === id);
    setState((prev) => ({
      ...prev,
      activeId: id,
      visibleIds: [id],
      passedIds: idx > 0 ? headings.slice(0, idx).map((h) => h.id) : [],
    }));

    window.history.replaceState(null, "", `#${id}`);
    scrollToTarget(target, -104, Boolean(prefersReducedMotion));
  };

  const progressPercent = Math.round(state.progress * 100);

  return (
    <div
      ref={scrollContainerRef}
      className="sticky top-28 max-h-[calc(100svh-8.5rem)] overflow-y-auto pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {/* Header row: Eyebrow + live reading progress percentage */}
      <div className="mb-4 flex items-center justify-between gap-3 pl-5">
        <p className="eyebrow">On this page</p>
        <span
          aria-label={`Article reading progress ${progressPercent}%`}
          className="font-mono text-[11px] tabular-nums text-muted transition-colors"
        >
          {progressPercent}%
        </span>
      </div>

      {/* Relative TOC wrapper with animated left rail */}
      <div className="relative pl-5">
        {/* Static hairline base rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-0 w-px bg-line/80"
        />

        {/* Overall reading progress subtle fill on the rail */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 w-px origin-top bg-accent/30 will-motion"
          style={{
            height: "100%",
            scaleY: state.progress,
          }}
        />

        {/* Dynamic spring-animated viewport span bar on the rail */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 -left-[0.5px] w-[2px] rounded-full bg-accent shadow-[0_0_12px_rgba(16,185,129,0.75)] will-motion"
          style={{
            y: indicatorY,
            height: indicatorHeight,
          }}
        />

        {/* Spring-animated active section focal dot */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 -left-[2.5px] h-1.5 w-1.5 rounded-full bg-accent ring-4 ring-accent/20 will-motion"
          style={{
            y: dotY,
          }}
        />

        <ul ref={listRef} className="relative flex flex-col gap-1 text-sm">
          {headings.map((h) => {
            const isPrimary = state.activeId === h.id;
            const isInViewport = state.visibleIds.includes(h.id);
            const isPassed = state.passedIds.includes(h.id);

            return (
              <li
                key={h.id}
                ref={(node) => {
                  if (node) {
                    itemRefs.current.set(h.id, node);
                  } else {
                    itemRefs.current.delete(h.id);
                  }
                }}
                className={cn("relative", h.level === 3 && "pl-3.5")}
              >
                {/* Shared-layout animated highlight pill behind the active heading */}
                {isPrimary && (
                  <motion.span
                    layoutId="blog-toc-active-pill"
                    aria-hidden="true"
                    transition={{
                      type: "spring",
                      stiffness: 360,
                      damping: 34,
                      mass: 0.3,
                    }}
                    className="pointer-events-none absolute inset-y-0.5 -right-2 -left-2.5 rounded-lg border border-accent/20 bg-accent/[0.07]"
                  />
                )}

                <a
                  href={`#${h.id}`}
                  aria-current={isPrimary ? "location" : undefined}
                  onClick={(e) => handleSelectHeading(e, h.id)}
                  className={cn(
                    "group relative z-10 flex min-h-9 items-center py-1.5 leading-snug transition-colors duration-200",
                    isPrimary
                      ? "font-medium text-fg"
                      : isInViewport
                        ? "text-fg/80"
                        : isPassed
                          ? "text-muted/60 hover:text-fg"
                          : "text-muted hover:text-fg",
                  )}
                >
                  <motion.span
                    animate={{
                      x: isPrimary ? 6 : isInViewport ? 3 : 0,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 380,
                      damping: 30,
                      mass: 0.25,
                    }}
                    className="inline-block text-pretty"
                  >
                    {h.text}
                  </motion.span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
