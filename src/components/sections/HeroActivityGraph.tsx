"use client";

import { memo, useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";

/**
 * Decorative "shipping activity" heat-map in the style of a contribution graph.
 * The levels are a fixed, seeded pattern (identical on server and client, so no
 * hydration drift) and carry no numeric claims — it is ornament, not analytics.
 */

const WEEKS = 28;
const DAYS = 7;
const MONTHS = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;
/** Last column, row index of the "today" cell that pulses like a live commit. */
const TODAY = { week: WEEKS - 1, day: 3 } as const;

type Level = 0 | 1 | 2 | 3 | 4;

const LEVEL_CLASS: Record<Level, string> = {
  0: "bg-line/60",
  1: "bg-accent/20",
  2: "bg-accent/40",
  3: "bg-accent/65",
  4: "bg-accent",
};

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Cell = { key: string; week: number; day: number; level: Level; sparkle: boolean };

const CELLS: Cell[] = (() => {
  const rand = mulberry32(2026);
  const out: Cell[] = [];
  for (let week = 0; week < WEEKS; week++) {
    // Slow wave so activity clusters into "sprints" instead of uniform noise.
    const burst = 0.55 + 0.45 * Math.sin(week * 0.55) * Math.cos(week * 0.21);
    for (let day = 0; day < DAYS; day++) {
      const weekend = day === 0 || day === 6;
      const r = rand() * (weekend ? 1.45 : 1) + (1 - burst) * 0.35;
      let level: Level = 0;
      if (r < 0.46) level = 0;
      else if (r < 0.68) level = 1;
      else if (r < 0.84) level = 2;
      else if (r < 0.95) level = 3;
      else level = 4;
      // Newest weeks always show a little warmth so the graph ends "alive".
      if (week >= WEEKS - 3 && level === 0 && !weekend) level = 1;
      const idx = week * DAYS + day;
      out.push({
        key: `${week}-${day}`,
        week,
        day,
        level,
        sparkle: level >= 3 && idx % 3 === 0,
      });
    }
  }
  return out;
})();

const GridCell = memo(function GridCell({
  cell,
  entered,
  live,
  animate,
}: {
  cell: Cell;
  entered: boolean;
  live: boolean;
  animate: boolean;
}) {
  const isToday = cell.week === TODAY.week && cell.day === TODAY.day;
  const base = `relative aspect-square rounded-[2px] outline-0 transition-[outline-color] duration-200 hover:outline hover:outline-1 hover:outline-fg/70 ${LEVEL_CLASS[cell.level]}`;

  const inner = (
    <>
      {animate && cell.sparkle ? (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[2px] bg-fg"
          initial={{ opacity: 0 }}
          animate={live && entered ? { opacity: [0, 0.75, 0] } : { opacity: 0 }}
          transition={
            live && entered
              ? {
                  duration: 2.6 + (cell.week % 5) * 0.45,
                  delay: 1.4 + (cell.week % 9) * 0.32,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0 }
          }
        />
      ) : null}
      {animate && isToday ? (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-[3px] border border-accent"
          initial={{ opacity: 0, scale: 1 }}
          animate={
            live && entered
              ? { opacity: [0.9, 0], scale: [1, 2.4] }
              : { opacity: 0, scale: 1 }
          }
          transition={
            live && entered
              ? { duration: 1.8, repeat: Infinity, ease: "easeOut", delay: 1.6 }
              : { duration: 0 }
          }
        />
      ) : null}
    </>
  );

  if (!animate) {
    return <span className={base}>{inner}</span>;
  }

  return (
    <motion.span
      className={base}
      initial={{ opacity: 0, scale: 0.3 }}
      animate={entered ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.3 }}
      transition={{
        duration: 0.4,
        // Column-major wave with a little per-row ripple, after the hero panel has faded in.
        delay: 0.55 + cell.week * 0.024 + cell.day * 0.014,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      {inner}
    </motion.span>
  );
});

export function HeroActivityGraph({ location }: { location: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const entered = useInView(ref, { once: true, amount: 0.3 });
  const live = useInView(ref, { amount: 0.1 });
  const animate = !reduce;

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Decorative activity graph showing steady, ongoing shipping of projects"
      className="relative my-5 overflow-hidden rounded-2xl border border-line/70 bg-bg/70 p-4"
    >
      {/* Header tags */}
      <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.14em]">
        <span className="text-faint">SHIPPING // ACTIVITY</span>
        <span className="text-accent/80">CWV 99+</span>
      </div>

      <div className="mt-3 flex gap-2">
        {/* Weekday labels (Mon / Wed / Fri, like the contribution graph) */}
        <div
          aria-hidden="true"
          className="grid shrink-0 grid-rows-7 gap-[3px] pt-[18px] font-mono text-[9px] leading-none text-faint"
        >
          {["", "Mon", "", "Wed", "", "Fri", ""].map((label, i) => (
            <span key={i} className="flex items-center">
              {label}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1">
          {/* Month labels */}
          <div
            aria-hidden="true"
            className="mb-1 grid font-mono text-[9px] leading-none text-muted"
            style={{ gridTemplateColumns: `repeat(${MONTHS.length}, minmax(0, 1fr))` }}
          >
            {MONTHS.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="grid grid-flow-col gap-[3px]"
              style={{
                gridTemplateRows: `repeat(${DAYS}, minmax(0, 1fr))`,
                gridTemplateColumns: `repeat(${WEEKS}, minmax(0, 1fr))`,
              }}
            >
              {CELLS.map((cell) => (
                <GridCell
                  key={cell.key}
                  cell={cell}
                  entered={entered}
                  live={live}
                  animate={animate}
                />
              ))}
            </div>

            {/* Soft scanning sweep that keeps the graph feeling alive */}
            {animate ? (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden rounded-[3px]"
              >
                <motion.div
                  className="absolute inset-y-0 left-0 w-1/5 bg-gradient-to-r from-transparent via-accent/20 to-transparent"
                  initial={{ x: "-100%" }}
                  animate={live && entered ? { x: ["-100%", "520%"] } : { x: "-100%" }}
                  transition={
                    live && entered
                      ? { duration: 5.2, repeat: Infinity, repeatDelay: 1.6, ease: "easeInOut", delay: 2 }
                      : { duration: 0 }
                  }
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Footer: location + legend */}
      <div className="mt-3 flex items-center justify-between font-mono text-[10px] tracking-[0.14em]">
        <span className="truncate text-faint">{location.toUpperCase()}</span>
        <span aria-hidden="true" className="flex shrink-0 items-center gap-1.5 text-muted">
          <span>Less</span>
          {([0, 1, 2, 3, 4] as const).map((l) => (
            <span key={l} className={`h-2.5 w-2.5 rounded-[2px] ${LEVEL_CLASS[l]}`} />
          ))}
          <span>More</span>
        </span>
      </div>
    </div>
  );
}
