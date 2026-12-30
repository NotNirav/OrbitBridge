"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { SuiteKey } from "@/components/landing/hero-section";
import {
  ECOSYSTEM_DETAILS,
  FADE_UP,
} from "@/components/landing/ecosystem-data";

export function EcosystemExplorerSection({
  activeSuite,
  onSelectSuite,
  onLaunchFeature,
}: {
  activeSuite: SuiteKey;
  onSelectSuite: (key: SuiteKey) => void;
  onLaunchFeature: (href: string, personaId?: string) => void;
}) {
  const activeDetail =
    ECOSYSTEM_DETAILS.find((item) => item.key === activeSuite) ??
    ECOSYSTEM_DETAILS[0];

  return (
    <>
      {/* 1. Spacious Role-First Overview ("Who uses OrbitBridge every day") */}
      <section id="ecosystem" className="bg-white py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-16">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={FADE_UP}
            className="max-w-3xl space-y-4"
          >
            <h2 className="font-display text-3xl sm:text-[3rem] font-semibold tracking-[-0.035em] leading-[1.06]">
              Three connected workspaces built for students, campuses, and industry teams.
            </h2>
            <p className="text-base text-[var(--ink-secondary)] leading-relaxed max-w-[60ch]">
              Each group gets a clean daily workspace that works on its own while feeding into one shared, verifiable talent record.
            </p>
          </motion.div>

          <div className="grid gap-6 lg:grid-cols-3">
            {[
              {
                title: "For Students",
                headline: "Prove what you built, not what you claimed",
                body: "Follow open career roadmaps, sync GitHub repos or non-CS CAD labs, and pass three-question Code Defense vivas to mint verified credentials.",
                cta: "Open Student OS",
                href: "/student",
                personaId: "persona-student-cs",
                surface: "bg-[#fff4fb] border-[#f8d7ee]",
                accent: "bg-[#ec4899]",
              },
              {
                title: "For Campus & T&P Teams",
                headline: "Simulate fair drives before rules go live",
                body: "Test CGPA cutoffs and two-week bootcamps against the 0.80 Four-Fifths benchmark, manage recruiter pipelines, and sign off on AI agent proposals.",
                cta: "Open Campus Command",
                href: "/admin",
                personaId: "persona-admin-apex",
                surface: "bg-[#fffbeb] border-[#f7e5a8]",
                accent: "bg-[#eab308]",
              },
              {
                title: "For Industry Operations",
                headline: "Turn live bottlenecks into vetted student hires",
                body: "Forecast SKU stockout delays, automate visual React Flow workflows, and launch real campus micro-bounties with private hirer playbooks.",
                cta: "Open Industry Ops",
                href: "/industry",
                personaId: "persona-industry-nexus",
                surface: "bg-[#eef5ff] border-[#cfe0ff]",
                accent: "bg-[#2563eb]",
              },
            ].map((card, idx) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0.94, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -4 }}
                className={`rounded-[28px] border p-8 flex flex-col justify-between gap-8 transition-shadow duration-200 hover:shadow-[var(--shadow-md)] ${card.surface}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className={`h-2.5 w-2.5 rounded-full ${card.accent}`} />
                    <span className="text-sm font-semibold text-[var(--ink-primary)]">
                      {card.title}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.025em] leading-snug text-[var(--ink-primary)]">
                    {card.headline}
                  </h3>
                  <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
                    {card.body}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onLaunchFeature(card.href, card.personaId)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#14151a] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#2a2c35] cursor-pointer"
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Interactive Workspace Explorer + Zentra-Style Striped Benchmarks */}
      <section
        id="platform"
        className="border-y border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-24 sm:py-32"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              variants={FADE_UP}
              className="max-w-2xl space-y-3"
            >
              <h2 className="font-display text-3xl sm:text-[2.85rem] font-semibold tracking-[-0.035em] leading-[1.08]">
                Explore what each workspace lets you do.
              </h2>
              <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
                Select any suite below to see its live workflows and jump straight in.
              </p>
            </motion.div>

            {/* Sliding Segmented Control */}
            <div
              role="tablist"
              aria-label="OrbitBridge workspaces"
              className="inline-flex flex-wrap items-center rounded-full border border-[var(--border-subtle)] bg-white p-1.5 shadow-[var(--shadow-xs)]"
            >
              {ECOSYSTEM_DETAILS.map((eco) => {
                const isSelected = eco.key === activeSuite;
                return (
                  <button
                    key={eco.key}
                    role="tab"
                    type="button"
                    aria-selected={isSelected}
                    onClick={() => onSelectSuite(eco.key)}
                    className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? "text-white"
                        : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="orbit-active-tab"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-[#14151a]"
                      />
                    )}
                    <span className="relative z-10">{eco.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeDetail.key}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-8 lg:grid-cols-12 items-stretch"
            >
              {/* Left 7 Cols: Spacious Workflow Cards */}
              <div className="lg:col-span-7 rounded-[28px] border border-[var(--border-subtle)] bg-white p-7 sm:p-9 shadow-[var(--shadow-sm)] flex flex-col justify-between gap-8">
                <div className="space-y-2.5">
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                    {activeDetail.title}
                  </h3>
                  <p className="text-base text-[var(--ink-secondary)] leading-relaxed max-w-[58ch]">
                    {activeDetail.summary}
                  </p>
                </div>

                <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                  {activeDetail.workflows.map((wf) => (
                    <div
                      key={wf.title}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-5 first:pt-6 last:pb-0"
                    >
                      <div className="space-y-1 max-w-lg">
                        <h4 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                          {wf.title}
                        </h4>
                        <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
                          {wf.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLaunchFeature(wf.href, wf.personaId)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition-[background-color,border-color] duration-150 hover:border-[#14151a] hover:bg-white cursor-pointer self-start sm:self-center"
                      >
                        <span>{wf.actionLabel}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 5 Cols: Striped Benchmark Card */}
              <div className="lg:col-span-5 rounded-[28px] border border-[var(--border-subtle)] bg-white p-7 sm:p-9 shadow-[var(--shadow-sm)] flex flex-col justify-between gap-8">
                <div className="space-y-1.5">
                  <h3 className="font-display text-xl font-semibold tracking-[-0.02em]">
                    Live workspace benchmarks
                  </h3>
                  <p className="text-sm text-[var(--ink-muted)]">
                    Real metrics measured across seeded tenants and deterministic engines.
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-3.5 items-end border-b border-[var(--border-subtle)] pb-6 pt-2">
                  {activeDetail.benchmarks.map((bar, i) => (
                    <div
                      key={`${activeDetail.key}-${bar.label}`}
                      className="flex flex-col items-center justify-end gap-2.5"
                    >
                      <span className="text-xs font-semibold text-[var(--ink-primary)] tabular-nums text-center">
                        {bar.value}
                      </span>
                      <div className="w-full h-32 flex items-end">
                        <motion.div
                          initial={{ scaleY: 0.2 }}
                          animate={{ scaleY: 1 }}
                          style={{
                            height: `${bar.heightPct}%`,
                            transformOrigin: "bottom",
                          }}
                          transition={{
                            duration: 0.5,
                            delay: i * 0.06,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`w-full rounded-t-[14px] rounded-b-[6px] ${bar.barClass}`}
                        />
                      </div>
                      <span className="text-xs font-medium text-[var(--ink-muted)] text-center leading-tight">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <p className="text-sm font-semibold text-[var(--ink-primary)]">
                    Also built into {activeDetail.label}
                  </p>
                  <ul className="space-y-2.5 text-sm text-[var(--ink-secondary)]">
                    {activeDetail.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 rounded-full bg-[#2563eb] shrink-0"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}
