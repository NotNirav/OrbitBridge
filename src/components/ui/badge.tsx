import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors tabular-nums",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--accent-soft)] text-[var(--accent-primary)]",
        secondary:
          "border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--ink-secondary)]",
        verified:
          "border-[var(--status-verified-border)] bg-[var(--status-verified-bg)] text-[var(--status-verified)]",
        observed:
          "border-[var(--status-observed-border)] bg-[var(--status-observed-bg)] text-[var(--status-observed)]",
        warning:
          "border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning)]",
        danger:
          "border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger)]",
        indigo:
          "border-indigo-200 bg-[var(--accent-indigo-soft)] text-[var(--accent-indigo)]",
        outline:
          "border-[var(--border-strong)] bg-transparent text-[var(--ink-secondary)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
