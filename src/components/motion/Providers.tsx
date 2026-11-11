"use client";

import { MotionConfig } from "motion/react";
import { SmoothScroll } from "./SmoothScroll";
import { PageTransition } from "./PageTransition";

/**
 * Global motion providers.
 * - MotionConfig reducedMotion="user": Motion disables transform/layout animation
 *   automatically when the OS asks for reduced motion.
 * - SmoothScroll: Lenis wired to GSAP's ticker (skipped for reduced motion).
 * - PageTransition: 600ms clip-path curtain wipe + scroll restoration across routes (P4-01).
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <PageTransition>{children}</PageTransition>
      </SmoothScroll>
    </MotionConfig>
  );
}
