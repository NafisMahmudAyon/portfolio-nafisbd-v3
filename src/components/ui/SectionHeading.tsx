"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { Reveal } from "@/components/motion/Reveal";
import { cn, pad } from "@/lib/utils";

export function SectionHeading({
  index,
  eyebrow,
  title,
  className,
}: {
  index: number;
  eyebrow: string;
  title: string;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOK, () => {
        const st = {
          trigger: root.current,
          start: "top 88%",
          end: "top 48%",
          scrub: 0.6,
        };
        gsap.fromTo(
          "[data-heading-line]",
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: st },
        );
        gsap.fromTo(
          "[data-heading-index]",
          { y: 8 },
          { y: 0, ease: "none", scrollTrigger: st },
        );
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={cn("flex flex-col gap-6", className)}>
      <div className="flex items-center gap-4">
        <span
          data-heading-index
          className="eyebrow inline-block text-accent will-motion"
        >
          {pad(index)}
        </span>
        <span className="relative h-px w-12 overflow-hidden bg-line/40">
          <span
            data-heading-line
            className="block h-full w-full origin-left bg-accent/80 will-motion"
          />
        </span>
        <span className="eyebrow">{eyebrow}</span>
      </div>
      <Reveal delay={0.06}>
        <h2 className="max-w-[18ch] text-[length:var(--text-h2)] font-medium leading-[1.02] tracking-[-0.035em] text-balance">
          {title}
        </h2>
      </Reveal>
    </div>
  );
}
