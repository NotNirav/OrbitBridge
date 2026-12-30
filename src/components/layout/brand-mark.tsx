import React from "react";
import { BRAND } from "@/config/brand";
import { cn } from "@/lib/utils";

export function BrandMark({
  inverted = false,
  size = "md",
  showIcon = true,
  className,
}: {
  inverted?: boolean;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  className?: string;
}) {
  const textSize =
    size === "lg"
      ? "text-[1.45rem]"
      : size === "sm"
        ? "text-[1rem]"
        : "text-[1.18rem]";

  const iconSize =
    size === "lg" ? "h-8 w-8" : size === "sm" ? "h-6 w-6" : "h-7 w-7";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 font-display font-bold tracking-[-0.035em] select-none leading-none",
        textSize,
        inverted ? "text-white" : "text-[var(--ink-primary)]",
        className
      )}
    >
      {showIcon && (
        <span
          aria-hidden="true"
          className={cn(
            "inline-flex items-center justify-center rounded-[9px] shrink-0",
            iconSize,
            inverted
              ? "bg-white text-[#141416]"
              : "bg-[#141416] text-white"
          )}
        >
          <svg
            viewBox="0 0 20 20"
            fill="none"
            className="h-[62%] w-[62%]"
          >
            <circle
              cx="10"
              cy="10"
              r="6.2"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M4.5 13.5C6.8 9.2 12.4 7 16.5 6.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </span>
      )}
      <span>{BRAND.name}</span>
    </span>
  );
}
