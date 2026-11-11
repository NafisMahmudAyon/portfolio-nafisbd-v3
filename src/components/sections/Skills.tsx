"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import { ScrollFade } from "@/components/motion/ScrollFade";
import { skills } from "@/data/content";
import { cn } from "@/lib/utils";

const ALL_ITEMS = skills.groups.flatMap((g) => g.items);
const MARQUEE_ITEMS = [...ALL_ITEMS, ...ALL_ITEMS, ...ALL_ITEMS, ...ALL_ITEMS];

function wrapUnitOffset(value: number, unit: number): number {
  if (unit <= 0) return 0;
  const mod = ((value % unit) + unit) % unit;
  return mod - 2 * unit;
}

export function Skills() {
  const root = useRef<HTMLElement>(null);
  const rowADragRef = useRef<HTMLDivElement>(null);
  const rowBDragRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const [selectedGroup, setSelectedGroup] = useState<string>("All");

  // Mutable drag & inertia state (kept outside React state for 60fps pointer updates)
  const dragState = useRef({
    active: false,
    lockedAxis: null as "x" | "y" | null,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    velocity: 0,
    offsetA: 0,
    offsetB: 0,
    unitWidth: 0,
    rafId: 0,
  });

  const applyDragTransforms = useCallback(() => {
    const a = rowADragRef.current;
    const b = rowBDragRef.current;
    if (!a || !b) return;

    const st = dragState.current;
    if (st.unitWidth <= 0) {
      st.unitWidth = a.scrollWidth / 4;
    }
    const unit = st.unitWidth;
    if (unit <= 0) return;

    const xA = wrapUnitOffset(st.offsetA, unit);
    const xB = wrapUnitOffset(st.offsetB, unit);
    a.style.transform = `translate3d(${xA}px, 0, 0)`;
    b.style.transform = `translate3d(${xB}px, 0, 0)`;
  }, []);

  useEffect(() => {
    const state = dragState.current;

    if (prefersReduced) {
      if (rowADragRef.current) rowADragRef.current.style.transform = "none";
      if (rowBDragRef.current) rowBDragRef.current.style.transform = "none";
      return;
    }

    const measure = () => {
      if (rowADragRef.current) {
        state.unitWidth = rowADragRef.current.scrollWidth / 4;
        applyDragTransforms();
      }
    };

    measure();
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      if (state.rafId) {
        window.cancelAnimationFrame(state.rafId);
      }
    };
  }, [applyDragTransforms, prefersReduced]);

  // Two marquee rows drift in opposite directions as the page scrolls (disabled under reduced motion)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOK, () => {
        gsap.fromTo(
          "[data-section-rule]",
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top 92%",
              end: "top 55%",
              scrub: 0.6,
            },
          },
        );
        gsap.fromTo(
          "[data-skills-tone]",
          { opacity: 0 },
          {
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top 85%",
              end: "top 30%",
              scrub: 0.6,
            },
          },
        );
        const st = {
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        };
        gsap.fromTo(
          "[data-row='a']",
          { xPercent: 0 },
          { xPercent: -12, ease: "none", scrollTrigger: st },
        );
        gsap.fromTo(
          "[data-row='b']",
          { xPercent: -12 },
          { xPercent: 0, ease: "none", scrollTrigger: st },
        );
      });
    },
    { scope: root },
  );

  const stopInertia = () => {
    if (dragState.current.rafId) {
      window.cancelAnimationFrame(dragState.current.rafId);
      dragState.current.rafId = 0;
    }
  };

  const startInertia = () => {
    if (prefersReduced) return;
    stopInertia();

    const step = () => {
      const st = dragState.current;
      st.velocity *= 0.93;
      if (Math.abs(st.velocity) < 0.25) {
        st.velocity = 0;
        st.rafId = 0;
        return;
      }
      st.offsetA += st.velocity;
      st.offsetB -= st.velocity * 0.85;
      applyDragTransforms();
      st.rafId = window.requestAnimationFrame(step);
    };

    dragState.current.rafId = window.requestAnimationFrame(step);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    stopInertia();
    const st = dragState.current;
    st.active = true;
    st.lockedAxis = e.pointerType === "mouse" ? "x" : null;
    st.pointerId = e.pointerId;
    st.startX = e.clientX;
    st.startY = e.clientY;
    st.lastX = e.clientX;
    st.velocity = 0;

    if (e.pointerType === "mouse") {
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragState.current;
    if (!st.active || e.pointerId !== st.pointerId || prefersReduced) return;

    if (!st.lockedAxis) {
      const totalDx = Math.abs(e.clientX - st.startX);
      const totalDy = Math.abs(e.clientY - st.startY);
      if (totalDx < 6 && totalDy < 6) return;

      if (totalDy >= totalDx) {
        // Yield cleanly to native vertical page scroll
        st.active = false;
        st.lockedAxis = "y";
        return;
      }
      st.lockedAxis = "x";
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if browser disallowed late pointer capture during touch pan
        }
      }
    }

    if (st.lockedAxis !== "x") return;

    const dx = e.clientX - st.lastX;
    st.lastX = e.clientX;
    st.velocity = st.velocity * 0.35 + dx * 0.65;
    st.offsetA += dx;
    st.offsetB -= dx * 0.85;
    applyDragTransforms();
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = dragState.current;
    if (!st.active || e.pointerId !== st.pointerId) return;

    st.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (st.lockedAxis === "x" && Math.abs(st.velocity) > 0.6) {
      startInertia();
    }
  };

  const visibleGroups =
    selectedGroup === "All"
      ? skills.groups
      : skills.groups.filter((g) => g.name === selectedGroup);

  const filterTabs = [
    { name: "All", count: ALL_ITEMS.length },
    ...skills.groups.map((g) => ({ name: g.name, count: g.items.length })),
  ];

  return (
    <section
      id="skills"
      ref={root}
      className="section-y relative overflow-hidden border-b hairline"
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-line/35">
        <div data-section-rule className="h-full w-full origin-left bg-line will-motion" />
      </div>
      <div
        data-skills-tone
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-surface/75 will-motion"
      />
      <div className="container-x relative z-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <SectionHeading index={2} eyebrow={skills.eyebrow} title={skills.title} />
            <Reveal delay={0.1} className="mt-6">
              <p className="text-lg text-muted">{skills.kicker}</p>
            </Reveal>
          </div>

          {/* Category filter pills (uses existing group names only) */}
          <ScrollFade distance={20}>
            <div
              role="group"
              aria-label="Filter skills by category"
              className="flex flex-wrap gap-2"
            >
              {filterTabs.map((tab) => {
                const active = selectedGroup === tab.name;
                return (
                  <button
                    key={tab.name}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedGroup(tab.name)}
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors active:scale-95",
                      active
                        ? "border-accent bg-accent font-medium text-accent-ink"
                        : "border-line bg-surface/50 text-muted hover:border-accent/60 hover:text-fg",
                    )}
                  >
                    <span>{tab.name}</span>
                    <span
                      className={cn(
                        "font-mono text-[11px]",
                        active ? "text-accent-ink/80" : "text-muted",
                      )}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </ScrollFade>
        </div>
      </div>

      {/* Decorative scroll-scrubbed + drag-to-nudge marquee rows (static under reduced motion) */}
      <div
        aria-hidden="true"
        data-cursor={prefersReduced ? undefined : "Drag"}
        data-cursor-mode={prefersReduced ? undefined : "drag"}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        className={cn(
          "relative z-10 mt-16 flex flex-col gap-3 select-none lg:mt-24",
          !prefersReduced && "touch-pan-y cursor-grab active:cursor-grabbing",
        )}
      >
        {(["a", "b"] as const).map((row) => (
          <div key={row} data-row={row} className="w-max will-motion">
            <div
              ref={row === "a" ? rowADragRef : rowBDragRef}
              className="flex w-max gap-10 whitespace-nowrap will-motion"
            >
              {MARQUEE_ITEMS.map((s, i) => (
                <span
                  key={`${row}-${i}`}
                  className={
                    "text-[clamp(2.5rem,8vw,7rem)] font-medium leading-none tracking-[-0.04em] " +
                    (i % 2 === 0
                      ? "text-fg"
                      : "text-transparent [-webkit-text-stroke:1px_var(--color-faint)]")
                  }
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Accessible, scannable categorized list */}
      <div className="container-x relative z-10 mt-20 lg:mt-28">
        <div
          data-skill-groups
          className={cn(
            "grid gap-12",
            visibleGroups.length > 1 ? "md:grid-cols-3" : "max-w-2xl grid-cols-1",
          )}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleGroups.map((g) => (
              <motion.div
                key={g.name}
                layout
                data-skill-group
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-baseline justify-between border-b hairline pb-4">
                  <h3 className="eyebrow">{g.name}</h3>
                  <span className="font-mono text-xs text-muted">{g.items.length}</span>
                </div>
                <ul className="mt-5 flex flex-wrap gap-2.5">
                  {g.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-line bg-surface/40 px-4 py-2 text-sm text-muted transition-[border-color,color,background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-accent/80 hover:bg-accent/[0.07] hover:text-fg hover:shadow-[0_0_22px_-5px_rgba(198,244,50,0.4)]"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
