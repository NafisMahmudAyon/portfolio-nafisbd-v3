"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { lockScroll, unlockScroll } from "@/lib/lenis";
import { cn } from "@/lib/utils";

/**
 * Exact intrinsic pixel dimensions of the full-page scroll screenshots in
 * `public/images/projects/*` so Next.js `<Image>` reserves the exact aspect ratio
 * from frame 0 with zero layout shift (CLS = 0) and shares the identical cached
 * `/_next/image` URL between `ProjectCard` and `ProjectDetailMedia`.
 */
const SCROLL_IMAGE_DIMENSIONS: Record<string, { width: number; height: number }> = {
  "/images/projects/airbnb-landing.png": { width: 1027, height: 3038 },
  "/images/projects/envobyte.png": { width: 1677, height: 8602 },
  "/images/projects/real-estate-landing.png": { width: 1920, height: 7706 },
  "/images/projects/real-estate.png": { width: 1677, height: 5083 },
  "/images/projects/travel-bangladesh.png": { width: 1421, height: 4907 },
};

export function getScrollImageDimensions(src: string): { width: number; height: number } {
  return SCROLL_IMAGE_DIMENSIONS[src] ?? { width: 1600, height: 4800 };
}

/**
 * Full-page screenshot renderer for `mode: "scroll"` projects.
 * - Renders the full-height landing page screenshot fitted to 100% container width (`w-full h-auto`).
 * - On desktop fine-pointer hover (`isHovered`), smoothly pans from top (`0px`) to bottom (`-maxScroll`)
 *   at a steady reading speed (`scrollSpeed` px/sec), returning smoothly to the top on mouse leave.
 */
export function ScrollableProjectImage({
  src,
  alt,
  isHovered,
  priority = false,
  scrollSpeed = 220,
  className,
}: {
  src: string;
  alt: string;
  isHovered: boolean;
  priority?: boolean;
  scrollSpeed?: number;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [maxScroll, setMaxScroll] = useState(0);

  const measure = useCallback(() => {
    const wrapEl = wrapRef.current;
    const imgEl = imgRef.current;
    if (!wrapEl || !imgEl) return;
    const containerH = wrapEl.clientHeight;
    const imageH = imgEl.offsetHeight;
    const nextMax = Math.max(0, Math.round(imageH - containerH));
    setMaxScroll((prev) => (prev === nextMax ? prev : nextMax));
  }, []);

  useEffect(() => {
    const wrapEl = wrapRef.current;
    const imgEl = imgRef.current;
    if (!wrapEl || !imgEl || typeof ResizeObserver === "undefined") return;

    const ro = new ResizeObserver(() => {
      measure();
    });
    ro.observe(wrapEl);
    ro.observe(imgEl);
    return () => ro.disconnect();
  }, [measure]);

  const dims = getScrollImageDimensions(src);
  const forwardDurationMs =
    maxScroll > 0 ? Math.max(1600, Math.round((maxScroll / scrollSpeed) * 1000)) : 0;
  const returnDurationMs =
    maxScroll > 0 ? Math.min(1200, Math.max(500, Math.round(forwardDurationMs * 0.3))) : 0;

  return (
    <div ref={wrapRef} className="relative h-full w-full overflow-hidden">
      <Image
        ref={imgRef}
        data-scroll-preview-img
        src={src}
        alt={alt}
        width={dims.width}
        height={dims.height}
        priority={priority}
        sizes="(min-width: 1024px) 58vw, (min-width: 768px) 46vw, 92vw"
        onLoad={measure}
        style={{
          transform:
            isHovered && maxScroll > 0
              ? `translate3d(0, -${maxScroll}px, 0)`
              : "translate3d(0, 0px, 0)",
          transitionProperty: "transform",
          transitionDuration: `${isHovered ? forwardDurationMs : returnDurationMs}ms`,
          transitionTimingFunction: isHovered ? "linear" : "cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        className={cn(
          "block h-auto w-full select-none will-change-transform motion-reduce:!translate-y-0 motion-reduce:!transition-none",
          className,
        )}
      />
    </div>
  );
}

/**
 * Mobile-only (`md:hidden`) fullscreen button + full-width scrollable modal for `mode: "scroll"` projects.
 * Tapping the icon opens a full-screen overlay where the image fits left-to-right (`w-full h-auto`)
 * and can be touch-scrolled from top to bottom.
 */
export function MobileScrollFullscreenControl({
  src,
  title,
  className,
}: {
  src: string;
  title: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lockScroll();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      unlockScroll();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const dims = getScrollImageDimensions(src);

  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label={`Open full-page scrollable preview of ${title}`}
        title="Full-page preview"
        className={cn(
          "absolute right-3 bottom-3 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-bg/85 text-fg shadow-lg backdrop-blur-md transition-all hover:border-accent hover:text-accent active:scale-90 md:hidden",
          className,
        )}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="15 3 21 3 21 9" />
          <polyline points="9 21 3 21 3 15" />
          <line x1="21" y1="3" x2="14" y2="10" />
          <line x1="3" y1="21" x2="10" y2="14" />
        </svg>
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`${title} full-page preview`}
                data-lenis-prevent
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-0 z-[130] flex h-[100dvh] w-full flex-col bg-bg"
              >
                {/* Sticky top bar with project title + 44x44 Close button */}
                <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-bg/90 px-4 py-3 backdrop-blur-xl">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-fg">{title}</p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                      Swipe up &amp; down to view full page
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close full-page preview"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface/80 text-fg transition-colors hover:border-accent hover:text-accent active:scale-90"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>

                {/* Full-width (left-to-right fit) touch-scrollable image viewport */}
                <div
                  data-lenis-prevent
                  className="flex-1 overflow-x-hidden overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch]"
                >
                  <Image
                    src={src}
                    alt={`${title} full-page preview`}
                    width={dims.width}
                    height={dims.height}
                    sizes="100vw"
                    priority
                    className="block h-auto w-full select-none"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

