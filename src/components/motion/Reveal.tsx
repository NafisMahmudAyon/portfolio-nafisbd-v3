"use client";

import { useEffect } from "react";
import {
  motion,
  useAnimate,
  useReducedMotion,
  type HTMLMotionProps,
} from "motion/react";
import { cn } from "@/lib/utils";

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  y?: number;
  /** Re-run the animation every time the element re-enters the viewport */
  repeat?: boolean;
};

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Progressive-enhancement in-view reveal (fade + rise) using Motion.
 * Renders at full opacity in SSR HTML so content is never stuck at opacity: 0
 * if JS fails or before hydration, and respects prefers-reduced-motion.
 */
export function Reveal({
  delay = 0,
  y = 28,
  repeat = false,
  className,
  children,
  ...rest
}: RevealProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    const el = scope.current;
    if (!el) return;

    if (prefersReduced) {
      void animate(el, { opacity: 1, y: 0 }, { duration: 0 });
      return;
    }

    const rect = el.getBoundingClientRect();
    const alreadyInView = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;

    if (alreadyInView && !repeat) {
      return;
    }

    if (!alreadyInView) {
      void animate(el, { opacity: 0, y }, { duration: 0 });
    }

    let revealed = alreadyInView;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!revealed || repeat) {
              revealed = true;
              void animate(
                el,
                { opacity: 1, y: 0 },
                { duration: 0.9, delay, ease: EASE_OUT_EXPO },
              );
            }
            if (!repeat) {
              io.unobserve(el);
            }
          } else if (repeat && entry.boundingClientRect.top > 0) {
            revealed = false;
            void animate(el, { opacity: 0, y }, { duration: 0.25 });
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [animate, delay, prefersReduced, repeat, scope, y]);

  return (
    <motion.div
      ref={scope}
      initial={false}
      className={cn(className)}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
