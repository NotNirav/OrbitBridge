"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, QrCode } from "lucide-react";
import { BRAND } from "@/config/brand";
import { BrandMark } from "@/components/layout/brand-mark";
import type { SuiteKey } from "@/components/landing/hero-section";
import type { DemoPersona } from "@/lib/data/seed-data";

interface EcosystemDetail {
  key: SuiteKey;
  label: string;
  title: string;
  summary: string;
  personaId?: string;
  workflows: Array<{
    title: string;
    description: string;
    href: string;
    personaId?: string;
    actionLabel: string;
  }>;
  benchmarks: Array<{
    label: string;
    value: string;
    heightPct: number;
    tone: string;
  }>;
  builtIn: string[];
}

const ECOSYSTEM_DETAILS: EcosystemDetail[] = [
  {
    key: "student",
    label: "Student OS",
    title: "Prove authorship through real work",
    summary:
      "Students follow open-source career roadmaps, sync live GitHub or non-CS CAD portfolios, and pass repo-specific Code Defense vivas without unreliable AI detectors.",
    personaId: "persona-student-cs",
    workflows: [
      {
        title: "Interactive career roadmaps",
        description:
          "Five open-source tracks across Backend, Full-Stack, AI/Data, DevOps, and Mechanical CAD with study streaks and auto-verified skill nodes.",
        href: "/student/roadmaps",
        personaId: "persona-student-cs",
        actionLabel: "Open roadmaps",
      },
      {
        title: "Evidence-gated Skill DNA and Code Defense",
        description:
          "Ingests public GitHub commits and non-CS lab artifacts, verifying authorship through a three-question contextual viva.",
        href: "/student/defense",
        personaId: "persona-student-cs",
        actionLabel: "Launch defense",
      },
      {
        title: "Three-round Monaco Mock Drive and dynamic resume",
        description:
          "Timed aptitude, sandboxed Web Worker coding tests, and AI technical interviews generate a QR-backed resume with zero PDF uploads.",
        href: "/student/mock-drive",
        personaId: "persona-student-cs",
        actionLabel: "Start mock drive",
      },
    ],
    benchmarks: [
      { label: "Roadmaps", value: "5 tracks", heightPct: 68, tone: "bg-[var(--deck-pink)]" },
      { label: "Authorship", value: "94% pass", heightPct: 92, tone: "bg-[var(--deck-yellow)]" },
      { label: "Web Worker", value: "< 120ms", heightPct: 80, tone: "bg-[var(--deck-blue)]" },
      { label: "Non-CS Proof", value: "100%", heightPct: 100, tone: "bg-[var(--deck-mint)]" },
    ],
    builtIn: [
      "Academic Study Copilot with flashcards and graded lab uploads",
      "Non-CS CAD, wet-lab, and business portfolio verification",
      "Campus event QR attendance that mints verified skills",
      "Clash-free lab booking and DPDP 2023 consent controls",
    ],
  },
  {
    key: "campus",
    label: "Campus T&P",
    title: "Run fair placement drives with full visibility",
    summary:
      "Placement teams simulate policy cutoffs before publishing, track branch-level skill gaps, and keep human officers in final sign-off over every AI agent proposal.",
    personaId: "persona-admin-apex",
    workflows: [
      {
        title: "Digital Twin What-If and Four-Fifths Fairness Simulator",
        description:
          "Adjust CGPA thresholds or simulate two-week skill bootcamps to forecast placement lift and catch adverse impact below the 0.80 ratio.",
        href: "/admin/simulator",
        personaId: "persona-admin-apex",
        actionLabel: "Run simulator",
      },
      {
        title: "Cohort skill-gap heatmap and recruiter CRM",
        description:
          "Monitor branch-by-branch verified coverage alongside department season targets and private recruiter follow-up pipelines.",
        href: "/admin",
        personaId: "persona-admin-apex",
        actionLabel: "Open command",
      },
      {
        title: "Human-in-the-loop agent control room",
        description:
          "Demand profilers, risk forecasters, and drive schedulers queue every recommendation for explicit human approval or override.",
        href: "/admin/agents",
        personaId: "persona-admin-apex",
        actionLabel: "Review queue",
      },
    ],
    benchmarks: [
      { label: "Fairness", value: "0.84 ratio", heightPct: 86, tone: "bg-[var(--deck-yellow)]" },
      { label: "Human Gate", value: "100%", heightPct: 100, tone: "bg-[var(--deck-mint)]" },
      { label: "Clash-Free", value: "0 conflicts", heightPct: 92, tone: "bg-[var(--deck-blue)]" },
      { label: "NAAC Export", value: "1 click", heightPct: 76, tone: "bg-[var(--deck-pink)]" },
    ],
    builtIn: [
      "Versioned declarative eligibility rules with frozen snapshots",
      "Unified clash-free master calendar across rooms and drives",
      "Formal student eligibility appeals queue with reviewer notes",
      "Multi-sheet NAAC and NIRF Excel accreditation exports",
    ],
  },
  {
    key: "industry",
    label: "Industry Ops",
    title: "Turn live operational bottlenecks into vetted hires",
    summary:
      "Engineering and operations teams forecast inventory stockouts, automate visual DAG pipelines, and scope real bottlenecks into pre-vetted campus micro-bounties.",
    personaId: "persona-industry-nexus",
    workflows: [
      {
        title: "Inventory forecasting to campus micro-bounties",
        description:
          "Spot SKU stockout risk and supplier lead-time anomalies, then launch scoped student sprints directly from critical alerts.",
        href: "/industry",
        personaId: "persona-industry-nexus",
        actionLabel: "Open ops desk",
      },
      {
        title: "Visual Workflow Automation Studio",
        description:
          "Build and test executable trigger, condition, and action pipelines on React Flow for reorder POs, alerts, and candidate fast-tracks.",
        href: "/industry/workflows",
        personaId: "persona-industry-nexus",
        actionLabel: "Launch studio",
      },
      {
        title: "Hiring Playbook and explainable talent discovery",
        description:
          "Track quarterly hiring OKRs, private organization scorecards, and reason-coded talent matches backed by clickable code and lab proof.",
        href: "/industry/playbook",
        personaId: "persona-industry-nexus",
        actionLabel: "Open playbook",
      },
    ],
    benchmarks: [
      { label: "SLA Health", value: "97% avg", heightPct: 94, tone: "bg-[var(--deck-blue)]" },
      { label: "DAG Speed", value: "Live run", heightPct: 84, tone: "bg-[var(--deck-mint)]" },
      { label: "Sectors", value: "4 orgs", heightPct: 72, tone: "bg-[var(--deck-yellow)]" },
      { label: "Explainable", value: "100%", heightPct: 100, tone: "bg-[var(--deck-pink)]" },
    ],
    builtIn: [
      "Multi-sector support across Cloud, FinTech, Biotech, and CAD",
      "In-app micro-bounty grading with direct drive fast-track",
      "Zero black-box ranking with full artifact proof trails",
      "Private hirer notes isolated strictly to each organization",
    ],
  },
  {
    key: "trust",
    label: "Public Trust",
    title: "Verify every credential and audit chain in seconds",
    summary:
      "External recruiters and campus auditors inspect cryptographically signed W3C credentials, verify artifact hashes, and run live multi-tenant isolation checks without signing in.",
    workflows: [
      {
        title: "Zero-login Public Skill Passport and verifier",
        description:
          "Scannable QR profiles export W3C Verifiable Credential JSON and validate artifact hashes or single-character tamper checks instantly.",
        href: "/passport/aarav-sharma",
        actionLabel: "Verify passport",
      },
      {
        title: "Live PostgreSQL RLS and SHA-256 chain auditor",
        description:
          "Run on-demand security checks to confirm zero cross-tenant leakage between colleges and verify append-only audit log integrity.",
        href: "/admin/governance",
        personaId: "persona-admin-apex",
        actionLabel: "Run audit",
      },
    ],
    benchmarks: [
      { label: "RLS Scope", value: "6 tenants", heightPct: 90, tone: "bg-[var(--deck-mint)]" },
      { label: "SHA-256", value: "Intact", heightPct: 100, tone: "bg-[var(--deck-blue)]" },
      { label: "DPDP 2023", value: "Full opt-in", heightPct: 88, tone: "bg-[var(--deck-yellow)]" },
      { label: "W3C VC", value: "v2.0 JSON", heightPct: 82, tone: "bg-[var(--deck-pink)]" },
    ],
    builtIn: [
      "India DPDP Act 2023 granular consent and GitHub revocation",
      "Strict zero behavioral monitoring guardrail for under-18 users",
      "ESCO, O*NET, and NSQF standardized skill taxonomy mapping",
      "Gemini API paired with deterministic zero-crash fallback",
    ],
  },
];

const MARQUEE_ITEMS = [
  "GitHub REST API",
  "W3C Verifiable Credentials v2.0",
  "ESCO / O*NET / NSQF",
  "Four-Fifths (0.80) Fairness",
  "Monaco Web Worker Sandbox",
  "React Flow Workflow Engine",
  "India DPDP Act 2023",
  "PostgreSQL RLS Isolation",
  "SHA-256 Audit Chain",
  "NAAC & NIRF Excel Export",
  "Non-CS CAD & Wet-Lab Proofs",
  "Human-in-the-Loop Oversight",
];

const REVEAL = {
  hidden: { opacity: 0.96, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function AdaptionSections({
  activeSuite,
  onSelectSuite,
  onLaunchFeature,
  personas,
  stats,
}: {
  activeSuite: SuiteKey;
  onSelectSuite: (key: SuiteKey) => void;
  onLaunchFeature: (href: string, personaId?: string) => void;
  personas: DemoPersona[];
  stats: {
    tenantsCount: number;
    bountiesCount: number;
    auditCount: number;
  };
}) {
  const activeDetail =
    ECOSYSTEM_DETAILS.find((item) => item.key === activeSuite) ??
    ECOSYSTEM_DETAILS[0];

  return (
    <div className="bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* 1. Adaption-Style Mission Statement & 3-Column Open Architectural Grid */}
      <section
        id="ecosystem"
        className="mx-auto max-w-7xl px-5 sm:px-8 py-20 sm:py-28"
      >
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={REVEAL}
          className="max-w-3xl space-y-5"
        >
          <h2 className="font-display text-3xl sm:text-[2.85rem] font-semibold tracking-[-0.035em] leading-[1.06] text-[var(--ink-primary)]">
            One connected platform where daily campus learning and industry operations verify each other.
          </h2>
          <p className="text-base text-[var(--ink-secondary)] leading-relaxed max-w-[60ch]">
            Every workspace delivers standalone daily utility while locking into a shared, tamper-evident proof graph across students, placement cells, and partner companies.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-10 md:grid-cols-3 md:gap-0 border-t border-[var(--border-subtle)] pt-10">
          {[
            {
              title: "Evidence-gated talent",
              body: "Skills only turn verified when backed by active GitHub commits, non-CS CAD or lab artifacts, micro-bounties, or a passed Code Defense viva.",
              cta: "Explore Student OS",
              href: "/student",
              personaId: "persona-student-cs",
            },
            {
              title: "Fair placement governance",
              body: "Simulate CGPA rules and skill bootcamps before drives open, check Four-Fifths cohort ratios, and require officer sign-off on AI agent proposals.",
              cta: "Open Campus Command",
              href: "/admin",
              personaId: "persona-admin-apex",
            },
            {
              title: "Connected industry ops",
              body: "Forecast SKU stockout delays, automate visual DAG workflows, and convert real operational bottlenecks into pre-vetted campus micro-bounties.",
              cta: "Launch Industry Ops",
              href: "/industry",
              personaId: "persona-industry-nexus",
            },
          ].map((pillar, idx) => (
            <motion.div
              key={pillar.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={REVEAL}
              className={`flex flex-col justify-between space-y-6 ${
                idx > 0
                  ? "md:border-l md:border-[var(--border-subtle)] md:pl-8"
                  : ""
              } ${idx < 2 ? "md:pr-8" : ""}`}
            >
              <div className="space-y-3">
                <h3 className="font-display text-xl font-semibold tracking-[-0.025em] text-[var(--ink-primary)]">
                  {pillar.title}
                </h3>
                <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
                  {pillar.body}
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onLaunchFeature(pillar.href, pillar.personaId)}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)] transition-opacity duration-150 hover:opacity-65 cursor-pointer"
                >
                  <span>{pillar.cta}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 2. Adaption-Style Deep Platform Showcase + Animated Comparative Bars */}
      <section
        id="platform"
        className="border-y border-[var(--border-subtle)] bg-white"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-20 sm:py-28 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={REVEAL}
              className="max-w-2xl space-y-3"
            >
              <h2 className="font-display text-3xl sm:text-[2.75rem] font-semibold tracking-[-0.035em] leading-[1.08]">
                Every suite built for live execution.
              </h2>
              <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
                Switch between all four workspaces to inspect core workflows, real engines, and built-in operational safeguards.
              </p>
            </motion.div>

            {/* Connected Segmented Control with Framer Motion Sliding Indicator */}
            <div
              role="tablist"
              aria-label="OrbitBridge ecosystem workspaces"
              className="inline-flex flex-wrap items-center rounded-full bg-[var(--bg-subtle)] p-1.5"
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
                        className="absolute inset-0 rounded-full bg-[var(--ink-primary)]"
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
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-12 lg:grid-cols-12 items-start pt-4"
            >
              {/* Left 7 Cols: Editorial Workflow Rows */}
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-2 pb-2">
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.025em]">
                    {activeDetail.title}
                  </h3>
                  <p className="text-base text-[var(--ink-secondary)] leading-relaxed max-w-[60ch]">
                    {activeDetail.summary}
                  </p>
                </div>

                <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                  {activeDetail.workflows.map((wf) => (
                    <div
                      key={wf.title}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-6"
                    >
                      <div className="space-y-1.5 max-w-xl">
                        <h4 className="font-display text-lg font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                          {wf.title}
                        </h4>
                        <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
                          {wf.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onLaunchFeature(wf.href, wf.personaId)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-white px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition-[background-color,border-color] duration-150 hover:border-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer self-start sm:self-center"
                      >
                        <span>{wf.actionLabel}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right 5 Cols: Adaption-Style Vertical Signal Bars + Built-in Capabilities */}
              <div className="lg:col-span-5 rounded-[var(--radius-xl)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-6 sm:p-8 space-y-8">
                <div className="space-y-1">
                  <p className="font-display text-lg font-semibold tracking-[-0.02em]">
                    Live ecosystem benchmarks
                  </p>
                  <p className="text-sm text-[var(--ink-muted)]">
                    Measured directly across seeded tenants and deterministic engines.
                  </p>
                </div>

                {/* Vertical Rising Signal Bars (Adaption Labs inspired) */}
                <div className="grid grid-cols-4 gap-3 items-end border-b border-[var(--border-subtle)] pb-4 pt-2">
                  {activeDetail.benchmarks.map((bar, i) => (
                    <div
                      key={`${activeDetail.key}-${bar.label}`}
                      className="flex flex-col items-center justify-end gap-2"
                    >
                      <span className="text-xs font-semibold text-[var(--ink-primary)] tabular-nums text-center">
                        {bar.value}
                      </span>
                      <div className="w-full h-28 flex items-end">
                        <motion.div
                          initial={{ scaleY: 0.25 }}
                          animate={{ scaleY: 1 }}
                          style={{
                            height: `${bar.heightPct}%`,
                            transformOrigin: "bottom",
                          }}
                          transition={{
                            duration: 0.45,
                            delay: i * 0.05,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={`w-full rounded-t-xl ${bar.tone}`}
                        />
                      </div>
                      <span className="text-xs text-[var(--ink-muted)] text-center leading-tight">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Clean Consistent Body List */}
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-[var(--ink-primary)]">
                    Included in {activeDetail.label}
                  </p>
                  <ul className="space-y-2.5 text-base text-[var(--ink-secondary)]">
                    {activeDetail.builtIn.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span
                          aria-hidden="true"
                          className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[var(--ink-primary)] shrink-0"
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

      {/* 3. Adaption-Style 3-Step End-to-End Loop + Infinite Open Standards Marquee */}
      <section id="loop" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-14">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={REVEAL}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
          >
            <div className="max-w-2xl space-y-3">
              <h2 className="font-display text-3xl sm:text-[2.75rem] font-semibold tracking-[-0.035em] leading-[1.08]">
                Follow one real hiring loop end to end.
              </h2>
              <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
                Standalone daily actions across three personas connect into one verifiable record without manual spreadsheet handoffs.
              </p>
            </div>
            <div className="flex items-center gap-6 text-sm text-[var(--ink-muted)] tabular-nums">
              <span>{stats.tenantsCount} isolated tenants</span>
              <span>{stats.bountiesCount} live bounties</span>
              <span>{stats.auditCount} chained audit logs</span>
            </div>
          </motion.div>

          <div className="grid gap-8 md:grid-cols-3">
            {[
              {
                step: "Learn and defend",
                title: "Aarav proves backend mastery",
                body: "Tracks an open-source career roadmap, syncs his public GitHub repository, and passes a three-question Code Defense viva to unlock a verified skill node.",
                cta: "Walk Aarav's step",
                href: "/student/roadmaps",
                personaId: "persona-student-cs",
              },
              {
                step: "Scope and automate",
                title: "Nexus Cloud launches a micro-bounty",
                body: "Detects a live queue and inventory bottleneck, scopes a campus sprint, triggers its React Flow fast-track pipeline, and logs a private hirer note.",
                cta: "Open Nexus playbook",
                href: "/industry/playbook",
                personaId: "persona-industry-nexus",
              },
              {
                step: "Simulate and verify",
                title: "Apex T&P confirms fairness and QR proof",
                body: "Checks Four-Fifths cohort fairness in the Digital Twin Simulator, approves the agent shortlist, and lets any recruiter verify Aarav's W3C credential in three seconds.",
                cta: "Inspect QR passport",
                href: "/passport/aarav-sharma",
              },
            ].map((stage) => (
              <motion.div
                key={stage.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={REVEAL}
                className="flex flex-col justify-between rounded-[var(--radius-xl)] bg-white border border-[var(--border-subtle)] p-7 space-y-6"
              >
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-[var(--accent-primary)]">
                    {stage.step}
                  </p>
                  <h3 className="font-display text-xl font-semibold tracking-[-0.025em]">
                    {stage.title}
                  </h3>
                  <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
                    {stage.body}
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => onLaunchFeature(stage.href, stage.personaId)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--ink-primary)] transition-opacity duration-150 hover:opacity-65 cursor-pointer"
                  >
                    <span>{stage.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Adaption-Style Continuous Horizontal Standards & Integration Strip */}
        <div className="mt-16 border-y border-[var(--border-subtle)] bg-white py-5 overflow-hidden">
          <div className="orbit-marquee-track items-center gap-10">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-10 whitespace-nowrap text-sm font-medium text-[var(--ink-secondary)]"
              >
                <span>{item}</span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-[var(--border-strong)]"
                />
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 4. High-Contrast Architectural Dark Trust Band (Adaption "Ownership Matters" Moment) */}
      <section id="trust" className="bg-[#111318] text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-20 sm:py-28 space-y-14">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={REVEAL}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-8"
          >
            <div className="max-w-2xl space-y-4">
              <h2 className="font-display text-3xl sm:text-[2.85rem] font-semibold tracking-[-0.035em] leading-[1.06] text-white">
                Trust built directly into the foundation.
              </h2>
              <p className="text-base text-white/75 leading-relaxed max-w-[58ch]">
                Campus and hiring decisions demand verifiable proof, strict tenant isolation, and clear human accountability on every step.
              </p>
            </div>
            <Link
              href="/passport/aarav-sharma"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#111318] transition-colors duration-150 hover:bg-white/90 self-start lg:self-auto"
            >
              <QrCode className="h-4 w-4" />
              <span>Verify a public passport</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="grid gap-10 md:grid-cols-3 border-t border-white/12 pt-10">
            {[
              {
                title: "Zero AI-code detector guesswork",
                body: "Students are never penalized by unreliable detector percentages. Authorship is verified through repo-specific Code Defense vivas, commit coherence, and mentor sign-off.",
              },
              {
                title: "AI proposes, humans decide",
                body: "Every agent action affecting student eligibility, risk flags, or drive scheduling enters a mandatory human review queue before taking effect.",
              },
              {
                title: "Tenant isolation and SHA-256 chain",
                body: "Row-Level Security isolates every campus and company tenant, while an append-only SHA-256 hash chain catches single-character audit tampering.",
              },
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={REVEAL}
                className={`space-y-3 ${
                  idx > 0 ? "md:border-l md:border-white/12 md:pl-8" : ""
                }`}
              >
                <h3 className="font-display text-xl font-semibold tracking-[-0.02em] text-white">
                  {item.title}
                </h3>
                <p className="text-base text-white/70 leading-relaxed">
                  {item.body}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Zero-Wait Live Persona Directory */}
      <section
        id="demo-dock"
        className="bg-white border-b border-[var(--border-subtle)]"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-20 sm:py-28 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <h2 className="font-display text-3xl sm:text-[2.75rem] font-semibold tracking-[-0.035em] leading-[1.08]">
                Step straight into any live tenant.
              </h2>
              <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
                Switch across isolated campuses and industry organizations in one click, or inspect zero-login student passports.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
              <Link
                href="/passport/aarav-sharma"
                className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] hover:opacity-65 transition-opacity"
              >
                <QrCode className="h-4 w-4" />
                <span>CS Passport (Aarav)</span>
              </Link>
              <Link
                href="/passport/meera-nair"
                className="inline-flex items-center gap-1.5 text-[var(--ink-primary)] hover:opacity-65 transition-opacity"
              >
                <QrCode className="h-4 w-4" />
                <span>Non-CS CAD Passport (Meera)</span>
              </Link>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-[var(--border-subtle)]">
            {personas.map((persona) => (
              <button
                key={persona.id}
                type="button"
                onClick={() => onLaunchFeature(persona.landingHref, persona.id)}
                className="group text-left flex items-center justify-between gap-4 border-r border-b border-[var(--border-subtle)] bg-white p-6 transition-colors duration-150 hover:bg-[var(--bg-canvas)] cursor-pointer"
              >
                <div className="space-y-1">
                  <p className="font-display text-base font-semibold tracking-[-0.015em] text-[var(--ink-primary)]">
                    {persona.label}
                  </p>
                  <p className="text-sm text-[var(--ink-muted)]">
                    {persona.subtitle}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink-primary)]" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Calm, Spacious Adaption-Style Footer */}
      <footer className="bg-[var(--bg-canvas)]">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-16 space-y-12">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5 space-y-4">
              <BrandMark size="lg" />
              <p className="text-base text-[var(--ink-secondary)] max-w-sm leading-relaxed">
                {BRAND.shortDescription}
              </p>
            </div>

            <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
              <div className="space-y-3">
                <p className="font-semibold text-[var(--ink-primary)]">Student OS</p>
                <ul className="space-y-2 text-[var(--ink-secondary)]">
                  <li>
                    <Link href="/student/roadmaps" className="hover:text-[var(--ink-primary)]">
                      Career Roadmaps
                    </Link>
                  </li>
                  <li>
                    <Link href="/student/defense" className="hover:text-[var(--ink-primary)]">
                      AI Code Defense
                    </Link>
                  </li>
                  <li>
                    <Link href="/student/mock-drive" className="hover:text-[var(--ink-primary)]">
                      Monaco Mock Drive
                    </Link>
                  </li>
                  <li>
                    <Link href="/student/resume" className="hover:text-[var(--ink-primary)]">
                      Dynamic Resume
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <p className="font-semibold text-[var(--ink-primary)]">Campus &amp; Industry</p>
                <ul className="space-y-2 text-[var(--ink-secondary)]">
                  <li>
                    <Link href="/admin/simulator" className="hover:text-[var(--ink-primary)]">
                      Fairness Simulator
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin/agents" className="hover:text-[var(--ink-primary)]">
                      Agent Control Room
                    </Link>
                  </li>
                  <li>
                    <Link href="/industry/workflows" className="hover:text-[var(--ink-primary)]">
                      Workflow Studio
                    </Link>
                  </li>
                  <li>
                    <Link href="/industry/playbook" className="hover:text-[var(--ink-primary)]">
                      Hiring Playbook
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <p className="font-semibold text-[var(--ink-primary)]">Trust &amp; Access</p>
                <ul className="space-y-2 text-[var(--ink-secondary)]">
                  <li>
                    <Link href="/passport/aarav-sharma" className="hover:text-[var(--ink-primary)]">
                      Public Passport
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin/governance" className="hover:text-[var(--ink-primary)]">
                      Audit Integrity
                    </Link>
                  </li>
                  <li>
                    <Link href="/login" className="hover:text-[var(--ink-primary)]">
                      Sign In
                    </Link>
                  </li>
                  <li>
                    <Link href="/signup" className="hover:text-[var(--ink-primary)]">
                      Create Account
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 text-sm text-[var(--ink-muted)]">
            <p>{BRAND.compliance.dpdp}</p>
            <p>{BRAND.compliance.credentials}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
