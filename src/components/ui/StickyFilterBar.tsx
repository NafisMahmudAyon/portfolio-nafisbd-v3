"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FilterChip } from "@/components/ui/Chip";
import { cn } from "@/lib/utils";

export type FilterBarItem = {
  value: string;
  label: string;
  count: number;
};

type StickyFilterBarProps = {
  ariaLabel: string;
  items: FilterBarItem[];
  selectedValue: string;
  onSelect: (value: string) => void;
};

/**
 * Sticky horizontal tag/category filter bar for `/projects` and `/blog`:
 * - Glides synchronously with `<Header>`: moves to `top-0` when the header hides on scroll-down
 *   (preventing any gap above the bar where cards peek through) and to `top-16 md:top-20` when
 *   the header reveals on scroll-up.
 * - Provides smooth edge-fade masks + left/right scroll buttons when chips overflow horizontally.
 */
export function StickyFilterBar({
  ariaLabel,
  items,
  selectedValue,
  onSelect,
}: StickyFilterBarProps) {
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const chipRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const updateScrollEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 6);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 6);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const rafId = window.requestAnimationFrame(updateScrollEdges);
    el.addEventListener("scroll", updateScrollEdges, { passive: true });
    window.addEventListener("resize", updateScrollEdges, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      el.removeEventListener("scroll", updateScrollEdges);
      window.removeEventListener("resize", updateScrollEdges);
    };
  }, [items, updateScrollEdges]);

  const scrollByOffset = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(240, Math.round(el.clientWidth * 0.55)) * direction;
    el.scrollBy({ left: step, behavior: "smooth" });
  };

  const handleSelect = (value: string) => {
    onSelect(value);
    const chipEl = chipRefs.current.get(value);
    const scroller = scrollerRef.current;
    if (chipEl && scroller && scroller.scrollWidth > scroller.clientWidth) {
      const targetLeft =
        chipEl.offsetLeft -
        scroller.clientWidth / 2 +
        chipEl.offsetWidth / 2;
      scroller.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="sticky top-16 z-30 border-y hairline bg-bg/92 backdrop-blur-xl md:top-20">
      <div className="container-x relative flex items-center">
        {/* Left fade mask + scroll button */}
        <div
          className={cn(
            "pointer-events-none absolute top-0 bottom-0 left-6 z-10 flex items-center bg-gradient-to-r from-bg via-bg/95 to-transparent pr-6 transition-opacity duration-200 md:left-10",
            canScrollLeft ? "opacity-100" : "opacity-0",
          )}
        >
          <button
            type="button"
            tabIndex={canScrollLeft ? 0 : -1}
            aria-label="Scroll filters left"
            onClick={() => scrollByOffset(-1)}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-full border border-line bg-surface/90 font-mono text-xs text-fg shadow-sm transition-colors hover:border-accent hover:text-accent active:scale-95",
              canScrollLeft ? "pointer-events-auto" : "pointer-events-none",
            )}
          >
            ←
          </button>
        </div>

        {/* Horizontal scrollable chip strip */}
        <div
          ref={scrollerRef}
          role="group"
          aria-label={ariaLabel}
          className="relative flex w-full snap-x snap-mandatory items-center gap-2 overflow-x-auto scroll-smooth py-3.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => (
            <div
              key={item.value}
              ref={(node) => {
                if (node) {
                  chipRefs.current.set(item.value, node);
                } else {
                  chipRefs.current.delete(item.value);
                }
              }}
              className="shrink-0"
            >
              <FilterChip
                active={selectedValue === item.value}
                count={item.count}
                onClick={() => handleSelect(item.value)}
              >
                {item.label}
              </FilterChip>
            </div>
          ))}
        </div>

        {/* Right fade mask + scroll button */}
        <div
          className={cn(
            "pointer-events-none absolute top-0 right-6 bottom-0 z-10 flex items-center justify-end bg-gradient-to-l from-bg via-bg/95 to-transparent pl-6 transition-opacity duration-200 md:right-10",
            canScrollRight ? "opacity-100" : "opacity-0",
          )}
        >
          <button
            type="button"
            tabIndex={canScrollRight ? 0 : -1}
            aria-label="Scroll filters right"
            onClick={() => scrollByOffset(1)}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-full border border-line bg-surface/90 font-mono text-xs text-fg shadow-sm transition-colors hover:border-accent hover:text-accent active:scale-95",
              canScrollRight ? "pointer-events-auto" : "pointer-events-none",
            )}
          >
            →
          </button>
        </div>
      </div>
    </div>
  );
}

