"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export function StripedProgress({
  label,
  valueLabel,
  pct,
  tone = "blue",
}: {
  label: string;
  valueLabel: string;
  pct: number;
  tone?: "blue" | "green" | "pink" | "amber";
}) {
  const clamped = Math.max(4, Math.min(100, pct));
  const stripeClass =
    tone === "green"
      ? "stripe-green"
      : tone === "pink"
        ? "stripe-pink"
        : tone === "amber"
          ? "stripe-amber"
          : "stripe-blue";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-[var(--ink-secondary)]">{label}</span>
        <span className="font-semibold text-[var(--ink-primary)] tabular-nums">
          {valueLabel}
        </span>
      </div>
      <div className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-500 ease-out",
            stripeClass
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}

export interface FunnelStage {
  label: string;
  value: string;
  pct: number;
  detail: string;
  href?: string;
}

export function StageFunnelCard({
  title,
  subtitle,
  stages,
  actionChips,
  onOpenCommand,
}: {
  title: string;
  subtitle: string;
  stages: FunnelStage[];
  actionChips?: Array<{ label: string; href: string }>;
  onOpenCommand?: () => void;
}) {
  const [selectedIdx, setSelectedIdx] = useState(
    Math.min(2, Math.max(0, stages.length - 1))
  );
  const activeStage = stages[selectedIdx] ?? stages[0];

  return (
    <div className="rounded-[24px] border border-[var(--border-subtle)] bg-white p-6 shadow-[var(--shadow-sm)] flex flex-col justify-between gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
            {title}
          </h2>
          <p className="text-sm text-[var(--ink-muted)] mt-0.5">{subtitle}</p>
        </div>
        {activeStage && (
          <div className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] tabular-nums">
            <span className="font-semibold">{activeStage.label}:</span>{" "}
            {activeStage.detail}
          </div>
        )}
      </div>

      {/* Zentra-Style Multi-Column Diagonal-Striped Funnel */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 items-end pt-2">
        {stages.map((st, idx) => {
          const isSelected = idx === selectedIdx;
          const heightPx = Math.max(44, Math.round((Math.min(100, Math.max(12, st.pct)) / 100) * 168));
          return (
            <button
              key={st.label}
              type="button"
              onClick={() => setSelectedIdx(idx)}
              className={cn(
                "group text-left flex flex-col justify-between rounded-[18px] p-3 transition-[background-color,box-shadow] duration-150 cursor-pointer",
                isSelected
                  ? "bg-gradient-to-b from-[#eff5ff] to-white ring-1 ring-[#2563eb]/20"
                  : "hover:bg-[var(--bg-canvas)]"
              )}
            >
              <div className="space-y-0.5 pb-4">
                <p
                  className={cn(
                    "text-xs font-medium truncate",
                    isSelected
                      ? "text-[var(--ink-primary)]"
                      : "text-[var(--ink-muted)]"
                  )}
                >
                  {st.label}
                </p>
                <p
                  className={cn(
                    "font-display text-2xl font-semibold tracking-[-0.03em] tabular-nums",
                    isSelected
                      ? "text-[var(--ink-primary)]"
                      : "text-[var(--ink-muted)]"
                  )}
                >
                  {st.value}
                </p>
              </div>

              <div className="w-full h-[176px] flex flex-col justify-end">
                <div
                  className={cn(
                    "w-full rounded-t-[14px] rounded-b-[6px] transition-[height,opacity] duration-300 ease-out",
                    isSelected
                      ? "bg-gradient-to-b from-[#2563eb] to-[#1d4ed8] shadow-[0_10px_24px_-8px_rgba(37,99,235,0.5)]"
                      : "stripe-blue opacity-80 group-hover:opacity-95"
                  )}
                  style={{ height: `${heightPx}px` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Interactive Explore Bar (Zentra signature prompt bar) */}
      {(actionChips || onOpenCommand) && (
        <div className="rounded-[18px] bg-gradient-to-r from-[#eef4ff] via-[#f5f7fb] to-[#eef4ff] p-3 border border-[#dbe7ff]">
          <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[12px] bg-white px-3.5 py-2.5 shadow-[var(--shadow-xs)]">
            <div className="flex items-center gap-2 flex-wrap text-xs text-[var(--ink-secondary)]">
              <Search className="h-3.5 w-3.5 text-[var(--accent-primary)] shrink-0" />
              <span className="font-medium text-[var(--ink-muted)]">
                Quick jump:
              </span>
              {actionChips?.map((chip) => (
                <Link
                  key={chip.href}
                  href={chip.href}
                  className="inline-flex items-center gap-1 rounded-md bg-[#fff3e0] px-2.5 py-1 text-xs font-semibold text-[#9a4a00] transition-colors hover:bg-[#ffe4bc]"
                >
                  <span>/{chip.label}</span>
                </Link>
              ))}
            </div>
            {onOpenCommand && (
              <button
                type="button"
                onClick={onOpenCommand}
                className="text-xs font-semibold text-[var(--ink-primary)] hover:underline cursor-pointer"
              >
                Open search (Ctrl+K)
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function DotMatrixCard({
  title,
  primaryMetric,
  deltaLabel,
  deltaValue,
  peakLabel,
  columns,
}: {
  title: string;
  primaryMetric: string;
  deltaLabel: string;
  deltaValue: string;
  peakLabel: string;
  columns: number[]; // values 1..5
}) {
  const peakIdx = columns.indexOf(Math.max(...columns));

  return (
    <div className="rounded-[24px] border border-[var(--border-subtle)] bg-white p-6 shadow-[var(--shadow-sm)] flex flex-col justify-between gap-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-base font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
          {title}
        </h3>
        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)]">
          {peakLabel}
        </span>
      </div>

      <div className="flex items-end justify-between gap-4">
        <p className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.04em] tabular-nums text-[var(--ink-primary)]">
          {primaryMetric}
        </p>

        {/* Zentra-style Green Dot Stacks */}
        <div
          aria-hidden="true"
          className="flex items-end gap-1.5 pb-1"
        >
          {columns.map((dots, cIdx) => {
            const isPeak = cIdx === peakIdx;
            return (
              <div key={cIdx} className="flex flex-col-reverse gap-1">
                {Array.from({ length: Math.max(1, Math.min(5, dots)) }).map(
                  (_, dIdx) => (
                    <span
                      key={dIdx}
                      className={cn(
                        "h-2.5 w-2.5 rounded-full",
                        isPeak ? "bg-[#16a34a]" : "bg-[#86efac]"
                      )}
                    />
                  )
                )}
              </div>
            );
          })}
        </div>

        <div className="text-right shrink-0">
          <p className="text-xs text-[var(--ink-muted)]">{deltaLabel}</p>
          <p className="text-sm font-semibold text-[var(--ink-primary)] tabular-nums">
            {deltaValue}
          </p>
        </div>
      </div>
    </div>
  );
}

export function GradientInsightCard({
  label,
  headline,
  summary,
  ctaLabel,
  ctaHref,
}: {
  label: string;
  headline: string;
  summary: string;
  ctaLabel: string;
  ctaHref: string;
}) {
  return (
    <div className="bento-insight-gradient rounded-[24px] p-6 text-white shadow-[var(--shadow-sm)] flex flex-col justify-between gap-6">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-white/18 backdrop-blur-sm border border-white/25 px-3 py-1 text-xs font-medium text-white">
          {label}
        </span>
        <Link
          href={ctaHref}
          aria-label={ctaLabel}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/18 backdrop-blur-sm text-white transition-colors hover:bg-white/30"
        >
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="space-y-2">
        <p className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.035em] leading-none tabular-nums">
          {headline}
        </p>
        <p className="text-sm text-white/90 leading-relaxed">{summary}</p>
      </div>

      <div>
        <Link
          href={ctaHref}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#14151a] transition-colors hover:bg-white/90"
        >
          <span>{ctaLabel}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
