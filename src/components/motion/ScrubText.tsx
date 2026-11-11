"use client";

import { useRef } from "react";
import { gsap, useGSAP, MQ } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/**
 * Word-by-word highlight scrubbed to scroll. Text is fully visible by default
 * (works without JS / with reduced motion); GSAP dims it, then lights it up
 * as the paragraph travels through the viewport.
 */
export function ScrubText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const root = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MQ.motionOK, () => {
        const words = gsap.utils.toArray<HTMLElement>("[data-word]", root.current);
        gsap.fromTo(
          words,
          { opacity: 0.54 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.12,
            scrollTrigger: {
              trigger: root.current,
              start: "top 82%",
              end: "bottom 45%",
              scrub: 0.6,
            },
          },
        );
      });
    },
    { scope: root },
  );

  const words = text.split(" ");
  return (
    <p ref={root} className={cn(className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i}>
            <span data-word className="inline-block will-motion">
              {w}
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </p>
  );
}
