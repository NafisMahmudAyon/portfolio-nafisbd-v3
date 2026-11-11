import type Lenis from "lenis";

/**
 * Module-level handle so any component can scroll programmatically
 * (nav anchors, "back to top") or lock scroll (mobile menu) without prop-drilling.
 */
let instance: Lenis | null = null;

export const setLenis = (l: Lenis | null) => {
  instance = l;
};

export const getLenis = () => instance;

export function scrollToTarget(
  target: string | number | HTMLElement,
  offset = 0,
  immediate = false,
) {
  if (instance) {
    instance.resize();
    instance.scrollTo(target, {
      offset,
      duration: immediate ? 0 : 1.25,
      immediate,
      force: true,
    });
    if (immediate && typeof target === "number") {
      window.scrollTo({ top: Math.max(0, target + offset), behavior: "auto" });
    }
    return;
  }

  // Fallback when Lenis is off (reduced motion / not mounted yet)
  if (typeof target === "number") {
    window.scrollTo({ top: Math.max(0, target + offset), behavior: "auto" });
    return;
  }

  const el =
    typeof target === "string"
      ? document.querySelector<HTMLElement>(target)
      : target;
  if (el) {
    const y = el.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top: Math.max(0, y), behavior: "auto" });
  }
}

export const lockScroll = () => instance?.stop();
export const unlockScroll = () => instance?.start();
