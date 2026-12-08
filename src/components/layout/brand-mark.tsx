import React from "react";
import { BRAND } from "@/config/brand";
import { cn } from "@/lib/utils";

export function BrandMark({
  inverted = false,
  size = "md",
  className,
}: {
  inverted?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const textSize =
    size === "lg"
      ? "text-[1.625rem]"
      : size === "sm"
        ? "text-[1rem]"
        : "text-[1.25rem]";

  return (
    <span
      className={cn(
        "inline-flex items-baseline gap-1 font-display font-bold tracking-[-0.045em] select-none leading-none",
        textSize,
        inverted ? "text-white" : "text-[var(--ink-primary)]",
        className
      )}
    >
      <span>{BRAND.name}</span>
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex h-[0.42em] w-[0.42em] -translate-y-[0.55em] rounded-full border-[1.75px]",
          inverted
            ? "border-white bg-transparent"
            : "border-[var(--ink-primary)] bg-[var(--ink-primary)]"
        )}
      />
    </span>
  );
}
