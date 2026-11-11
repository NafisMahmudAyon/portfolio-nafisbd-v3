import { cn } from "@/lib/utils";

type BaseChipProps = {
  children: React.ReactNode;
  mono?: boolean;
  className?: string;
};

type StaticChipProps = BaseChipProps & {
  as?: "span" | "li";
};

type FilterChipProps = BaseChipProps & {
  active?: boolean;
  count?: number;
  onClick: () => void;
  ariaLabel?: string;
};

/**
 * Shared token-based pill chip (P5-00).
 * Static variant renders metadata/stack tags; interactive FilterChip renders >= 44px filter buttons.
 */
export function Chip({
  as: Tag = "span",
  children,
  mono = false,
  className,
}: StaticChipProps) {
  return (
    <Tag
      className={cn(
        "inline-flex items-center rounded-full border border-line bg-surface/50 px-3.5 py-1.5 text-muted transition-colors hover:border-accent/70 hover:text-fg",
        mono
          ? "font-mono text-[11px] uppercase tracking-wider"
          : "text-xs sm:text-sm",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function FilterChip({
  children,
  active = false,
  count,
  onClick,
  ariaLabel,
  className,
}: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={ariaLabel}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-11 shrink-0 snap-start items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors active:scale-95",
        active
          ? "border-accent bg-accent font-medium text-accent-ink"
          : "border-line bg-surface/60 text-muted hover:border-accent/60 hover:text-fg",
        className,
      )}
    >
      <span>{children}</span>
      {typeof count === "number" && (
        <span
          className={cn(
            "font-mono text-[11px]",
            active ? "text-accent-ink/80" : "text-muted",
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}

