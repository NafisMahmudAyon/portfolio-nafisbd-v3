"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";
import { gsap } from "@/lib/gsap";
import { cn } from "@/lib/utils";

type CursorMode = "default" | "link" | "media" | "drag" | "text";

type CursorState = {
  mode: CursorMode;
  label: string | null;
};

const CURSOR_MEDIA_QUERY =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

function subscribeCapability(onStoreChange: () => void) {
  const mq = window.matchMedia(CURSOR_MEDIA_QUERY);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getCapabilitySnapshot() {
  return window.matchMedia(CURSOR_MEDIA_QUERY).matches;
}

function getCapabilityServerSnapshot() {
  return false;
}

function resolveCursorState(target: EventTarget | null): CursorState {
  if (!(target instanceof Element)) {
    return { mode: "default", label: null };
  }

  const explicit = target.closest<HTMLElement>("[data-cursor], [data-cursor-mode]");
  if (explicit) {
    const rawMode = explicit.dataset.cursorMode as CursorMode | undefined;
    const rawLabel = explicit.dataset.cursor?.trim() || null;

    if (rawMode === "drag" || rawLabel?.toLowerCase() === "drag") {
      return { mode: "drag", label: rawLabel ?? "Drag" };
    }
    if (rawMode === "media" || rawLabel) {
      return { mode: "media", label: rawLabel ?? "View" };
    }
    if (rawMode === "text") {
      return { mode: "text", label: null };
    }
    if (rawMode === "link") {
      return { mode: "link", label: null };
    }
  }

  const interactive = target.closest<HTMLElement>(
    "a, button, summary, label, input, textarea, select, [role='button'], [role='tab']",
  );
  if (interactive) {
    if (
      interactive.matches(
        "input[type='text'], input[type='email'], input[type='search'], input[type='url'], textarea",
      )
    ) {
      return { mode: "text", label: null };
    }
    return { mode: "link", label: null };
  }

  const prose = target.closest<HTMLElement>("p, blockquote, pre, code");
  if (prose && !prose.closest("[aria-hidden='true']")) {
    return { mode: "text", label: null };
  }

  return { mode: "default", label: null };
}

const DIMENSIONS: Record<CursorMode, { width: number; height: number; radius: number }> = {
  default: { width: 10, height: 10, radius: 999 },
  link: { width: 44, height: 44, radius: 999 },
  media: { width: 80, height: 80, radius: 999 },
  drag: { width: 88, height: 36, radius: 999 },
  text: { width: 3, height: 22, radius: 999 },
};

/**
 * Custom cursor v2 — mounted strictly for fine pointers with motion enabled.
 * Position is driven at 60fps via gsap.quickTo without React re-renders;
 * shape morphs across default / link / media / drag / text states.
 */
export function Cursor() {
  const enabled = useSyncExternalStore(
    subscribeCapability,
    getCapabilitySnapshot,
    getCapabilityServerSnapshot,
  );

  const outerRef = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<CursorState>({ mode: "default", label: null });
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (!enabled || !outerRef.current) return;

    const outer = outerRef.current;
    const rootEl = document.documentElement;
    rootEl.classList.add("has-cursor");

    let hasPlaced = false;
    const xTo = gsap.quickTo(outer, "x", { duration: 0.18, ease: "power3.out" });
    const yTo = gsap.quickTo(outer, "y", { duration: 0.18, ease: "power3.out" });
    const opacityTo = gsap.quickTo(outer, "opacity", { duration: 0.2, ease: "power2.out" });

    const updateTargetState = (target: EventTarget | null) => {
      const next = resolveCursorState(target);
      setCursor((prev) =>
        prev.mode === next.mode && prev.label === next.label ? prev : next,
      );
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") {
        rootEl.classList.remove("has-cursor");
        opacityTo(0);
        return;
      }

      if (!rootEl.classList.contains("has-cursor")) {
        rootEl.classList.add("has-cursor");
      }

      if (!hasPlaced) {
        hasPlaced = true;
        gsap.set(outer, { x: e.clientX, y: e.clientY });
      } else {
        xTo(e.clientX);
        yTo(e.clientY);
      }
      opacityTo(1);
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      updateTargetState(e.target);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      setPressed(true);
    };

    const onPointerUp = () => {
      setPressed(false);
    };

    const onDocumentLeave = () => {
      opacityTo(0);
    };

    const onDocumentEnter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      opacityTo(1);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerover", onPointerOver, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    rootEl.addEventListener("pointerleave", onDocumentLeave, { passive: true });
    rootEl.addEventListener("pointerenter", onDocumentEnter, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerover", onPointerOver);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      rootEl.removeEventListener("pointerleave", onDocumentLeave);
      rootEl.removeEventListener("pointerenter", onDocumentEnter);
      rootEl.classList.remove("has-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  const isSolidBadge = cursor.mode === "media" || cursor.mode === "drag";
  const dims = DIMENSIONS[cursor.mode];

  return (
    <div
      ref={outerRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed left-0 top-0 z-[100] opacity-0 will-motion",
        !isSolidBadge && "mix-blend-difference",
      )}
    >
      <motion.div
        animate={{
          width: dims.width,
          height: dims.height,
          borderRadius: dims.radius,
          scale: pressed ? 0.86 : 1,
        }}
        transition={{ type: "spring", stiffness: 380, damping: 28, mass: 0.3 }}
        className={cn(
          "-translate-x-1/2 -translate-y-1/2 flex items-center justify-center transition-colors duration-150",
          cursor.mode === "default" && "bg-white",
          cursor.mode === "link" && "border border-white/90 bg-white/15",
          cursor.mode === "text" && "bg-white/85",
          isSolidBadge &&
            "bg-fg text-bg shadow-[0_8px_28px_rgba(0,0,0,0.45)] ring-1 ring-black/15",
        )}
      >
        {cursor.mode === "media" && cursor.label && (
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-bg">
            {cursor.label}
          </span>
        )}
        {cursor.mode === "drag" && (
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-bg">
            ‹ {cursor.label ?? "Drag"} ›
          </span>
        )}
      </motion.div>
    </div>
  );
}
