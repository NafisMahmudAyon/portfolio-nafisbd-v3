"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  type FilterBarItem,
  StickyFilterBar,
} from "@/components/ui/StickyFilterBar";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Reveal } from "@/components/motion/Reveal";
import type { Project } from "@/data/content";

export function ProjectsGridClient({ items }: { items: Project[] }) {
  const [selectedTag, setSelectedTag] = useState<string>("All");

  const filterItems = useMemo<FilterBarItem[]>(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      for (const tag of item.tags) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return [
      { value: "All", label: "All", count: items.length },
      ...Array.from(counts.entries()).map(([tag, count]) => ({
        value: tag,
        label: `#${tag}`,
        count,
      })),
    ];
  }, [items]);

  const filtered = useMemo(() => {
    if (selectedTag === "All") return items;
    return items.filter((p) => p.tags.includes(selectedTag));
  }, [items, selectedTag]);

  return (
    <div>
      {/* Sticky desktop / horizontal-snap mobile tag filter bar */}
      <StickyFilterBar
        ariaLabel="Filter projects by tag"
        items={filterItems}
        selectedValue={selectedTag}
        onSelect={setSelectedTag}
      />

      {/* 1-col mobile / 2-col >= 768px project grid */}
      <section aria-label="Projects list" className="container-x pt-14 pb-20 md:pt-20 md:pb-28">
        <div className="grid gap-x-10 gap-y-16 md:grid-cols-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((p, idx) => (
              <motion.div
                key={p.slug}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <ProjectCard p={p} index={idx} variant="grid" />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Bottom navigation matching "See More Projects" language */}
        <Reveal className="mt-24 border-t hairline pt-14 md:mt-32 md:pt-20">
          <Link
            href="/"
            data-cursor="Open"
            className="group inline-flex min-h-14 items-center gap-4 text-2xl font-medium tracking-tight transition-colors hover:text-accent sm:text-3xl md:text-4xl active:scale-95"
          >
            <span>Back to home</span>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-line transition-all duration-500 ease-out-expo group-hover:border-accent group-hover:bg-accent group-hover:text-accent-ink">
              →
            </span>
          </Link>
        </Reveal>
      </section>
    </div>
  );
}

