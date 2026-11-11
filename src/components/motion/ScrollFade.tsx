"use client";

import { useRef, useSyncExternalStore } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

const MOTION_OK_QUERY = "(prefers-reduced-motion: no-preference)";

function subscribeMotion(onStoreChange: () => void) {
  const mq = window.matchMedia(MOTION_OK_QUERY);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getMotionSnapshot() {
  return window.matchMedia(MOTION_OK_QUERY).matches;
}

function getMotionServerSnapshot() {
  return false;
}

/**
 * Reversible "hide / fade / show" tied directly to scroll position:
 * content fades + rises in as it enters, holds at full contrast, then
 * gently recedes as it leaves. Renders completely static and visible in SSR
 * and under prefers-reduced-motion: reduce.
 */
export function ScrollFade({
  children,
  className,
  distance = 28,
}: {
  children: React.ReactNode;
  className?: string;
  distance?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const motionEnabled = useSyncExternalStore(
    subscribeMotion,
    getMotionSnapshot,
    getMotionServerSnapshot,
  );

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const opacity = useTransform(scrollYProgress, [0, 0.14, 0.86, 1], [0, 1, 1, 0]);
  const y = useTransform(scrollYProgress, [0, 0.14, 0.86, 1], [distance, 0, 0, -distance]);

  return (
    <motion.div
      ref={ref}
      style={motionEnabled ? { opacity, y } : undefined}
      className={cn(motionEnabled && "will-motion", className)}
    >
      {children}
    </motion.div>
  );
}
