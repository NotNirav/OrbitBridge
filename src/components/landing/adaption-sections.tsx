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
    barClass: string;
  }>;
  highlights: string[];
}

const ECOSYSTEM_DETAILS: EcosystemDetail[] = [
  {
    key: "student",
    label: "Student OS",
    title: "Learn on open roadmaps and prove real skills",
    summary:
      "Students track open career roadmaps, link live GitHub repos or non-CS CAD portfolios, and pass repo-specific Code Defense vivas without AI detector guesswork.",
    personaId: "persona-student-cs",
    workflows: [
      {
        title: "Career Roadmaps",
        description:
          "Five open tracks across Backend, Full-Stack, AI/Data, DevOps, and Mechanical CAD with streaks and verified nodes.",
        href: "/student/roadmaps",
        personaId: "persona-student-cs",
        actionLabel: "Open roadmaps",
      },
      {
        title: "Skill DNA and AI Code Defense",
        description:
          "Sync public GitHub repositories or CAD labs and confirm authorship with a three-question contextual viva.",
        href: "/student/defense",
        personaId: "persona-student-cs",
        actionLabel: "Launch defense",
      },
      {
        title: "Monaco Mock Drive and Dynamic Resume",
        description:
          "Complete aptitude, sandboxed coding tests, and AI interviews to generate a live QR-backed resume.",
        href: "/student/mock-drive",
        personaId: "persona-student-cs",
        actionLabel: "Start mock drive",
      },
    ],
    benchmarks: [
      { label: "Roadmaps", value: "5 tracks", heightPct: 68, barClass: "stripe-pink" },
      { label: "Defense", value: "94% pass", heightPct: 92, barClass: "stripe-amber" },
      { label: "Sandbox", value: "< 120ms", heightPct: 80, barClass: "stripe-blue" },
      { label: "Non-CS", value: "100%", heightPct: 100, barClass: "stripe-green" },
    ],
    highlights: [
      "Academic Study Copilot with flashcards and graded lab uploads",
      "Non-CS CAD, wet-lab, and business portfolio verification",
      "Campus event QR check-in and DPDP 2023 consent vault",
    ],
  },
  {
    key: "campus",
    label: "Campus T&P",
    title: "Run fair placement drives with full transparency",
    summary:
      "Placement officers test eligibility rules before publishing, spot cohort skill gaps early, and approve every AI agent recommendation before it takes effect.",
    personaId: "persona-admin-apex",
    workflows: [
      {
        title: "What-If Eligibility and Fairness Simulator",
        description:
          "Slide CGPA cutoffs or simulate two-week skill bootcamps to catch adverse impact below the 0.80 Four-Fifths benchmark.",
        href: "/admin/simulator",
        personaId: "persona-admin-apex",
        actionLabel: "Run simulator",
      },
      {
        title: "Cohort Readiness and Recruiter CRM",
        description:
          "Track branch-wise verified skill coverage, department placement targets, and recruiter follow-ups in one view.",
        href: "/admin",
        personaId: "persona-admin-apex",
        actionLabel: "Open dashboard",
      },
      {
        title: "Human-in-the-Loop Agent Control Room",
        description:
          "Autonomous agents draft demand reports, risk alerts, and room schedules that wait for explicit officer approval.",
        href: "/admin/agents",
        personaId: "persona-admin-apex",
        actionLabel: "Review queue",
      },
    ],
    benchmarks: [
      { label: "Fairness", value: "0.84 ratio", heightPct: 86, barClass: "stripe-amber" },
      { label: "Human Gate", value: "100%", heightPct: 100, barClass: "stripe-green" },
      { label: "Calendar", value: "0 clashes", heightPct: 92, barClass: "stripe-blue" },
      { label: "NAAC Export", value: "1 click", heightPct: 74, barClass: "stripe-pink" },
    ],
    highlights: [
      "Declarative versioned eligibility rules with student appeal workflows",
      "Clash-free master calendar across rooms, events, and drives",
      "One-click multi-sheet NAAC and NIRF Excel exports",
    ],
  },
  {
    key: "industry",
    label: "Industry Ops",
    title: "Convert live operational bottlenecks into vetted hires",
    summary:
      "Partner companies monitor SKU stockouts, run visual automation pipelines, and turn real engineering backlogs into scoped campus micro-bounties.",
    personaId: "persona-industry-nexus",
    workflows: [
      {
        title: "Inventory Forecasting and Micro-Bounties",
        description:
          "Detect stockout and supplier lead-time anomalies, then publish scoped student sprints directly from critical alerts.",
        href: "/industry",
        personaId: "persona-industry-nexus",
        actionLabel: "Open ops desk",
      },
      {
        title: "Visual Workflow Automation Studio",
        description:
          "Build and execute React Flow trigger, condition, and action pipelines for reorder POs and candidate fast-tracks.",
        href: "/industry/workflows",
        personaId: "persona-industry-nexus",
        actionLabel: "Launch studio",
      },
      {
        title: "Hiring Playbook and Verified Talent Search",
        description:
          "Manage quarterly hiring goals, private organization notes, and explainable candidate matches backed by real proof.",
        href: "/industry/playbook",
        personaId: "persona-industry-nexus",
        actionLabel: "Open playbook",
      },
    ],
    benchmarks: [
      { label: "SLA Health", value: "97% avg", heightPct: 94, barClass: "stripe-blue" },
      { label: "DAG Engine", value: "Live run", heightPct: 84, barClass: "stripe-green" },
      { label: "Sectors", value: "4 orgs", heightPct: 72, barClass: "stripe-amber" },
      { label: "Explainable", value: "100%", heightPct: 100, barClass: "stripe-pink" },
    ],
    highlights: [
      "Multi-sector coverage across Cloud, FinTech, Biotech, and CAD",
      "In-app micro-bounty review with one-click drive fast-track",
      "Private hirer scorecards strictly isolated to each organization",
    ],
  },
  {
    key: "trust",
    label: "Public Trust",
    title: "Verify credentials and audit logs in seconds",
    summary:
      "Any recruiter or auditor can verify W3C credentials, validate artifact hashes, and inspect multi-tenant security without creating an account.",
    workflows: [
      {
        title: "Public Skill Passport and Hash Verifier",
        description:
          "Scannable QR profiles export W3C Verifiable Credential JSON and detect single-character tampering immediately.",
        href: "/passport/aarav-sharma",
        actionLabel: "Verify passport",
      },
      {
        title: "Multi-Tenant RLS and SHA-256 Chain Auditor",
        description:
          "Run live security verification confirming zero leakage across isolated tenants and an intact append-only audit log.",
        href: "/admin/governance",
        personaId: "persona-admin-apex",
        actionLabel: "Run audit",
      },
    ],
    benchmarks: [
      { label: "RLS Scope", value: "6 tenants", heightPct: 90, barClass: "stripe-green" },
      { label: "SHA-256", value: "Intact", heightPct: 100, barClass: "stripe-blue" },
      { label: "DPDP 2023", value: "Opt-in", heightPct: 86, barClass: "stripe-amber" },
      { label: "W3C VC", value: "v2.0 JSON", heightPct: 80, barClass: "stripe-pink" },
    ],
    highlights: [
      "India DPDP Act 2023 granular consent and instant GitHub revocation",
      "Strict zero behavioral monitoring guardrail for under-18 students",
      "ESCO, O*NET, and NSQF standardized skill taxonomy mapping",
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

const FADE_UP = {
  hidden: { opacity: 0.94, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] as const },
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
    <div className="text-[var(--ink-primary)]">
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

      {/* 3. Clear 3-Step Real Story + Standards Marquee */}
      <section id="loop" className="bg-white py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-16">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={FADE_UP}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
          >
            <div className="max-w-2xl space-y-3">
              <h2 className="font-display text-3xl sm:text-[2.85rem] font-semibold tracking-[-0.035em] leading-[1.08]">
                How one student project turns into a verified hire.
              </h2>
              <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
                Follow three real steps across our pre-seeded student, industry, and campus accounts.
              </p>
            </div>
            <div className="flex items-center gap-6 text-sm font-medium text-[var(--ink-muted)] tabular-nums">
              <span>{stats.tenantsCount} isolated tenants</span>
              <span>{stats.bountiesCount} active bounties</span>
              <span>{stats.auditCount} chained audit logs</span>
            </div>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: "Step 1: Student proves skill",
                title: "Aarav passes Code Defense",
                body: "Syncs his public GitHub repository, follows the Backend Roadmap, and defends his architecture in a three-question viva.",
                cta: "Try Aarav's roadmap",
                href: "/student/roadmaps",
                personaId: "persona-student-cs",
              },
              {
                step: "Step 2: Industry scopes sprint",
                title: "Nexus Cloud runs a micro-bounty",
                body: "Spots an inventory bottleneck, launches a campus sprint, triggers its automated React Flow pipeline, and adds a private hirer note.",
                cta: "Open Nexus playbook",
                href: "/industry/playbook",
                personaId: "persona-industry-nexus",
              },
              {
                step: "Step 3: Campus verifies fairness",
                title: "Apex T&P confirms 0.80+ fairness",
                body: "Checks cohort impact in the Fairness Simulator, approves the agent shortlist, and lets employers verify Aarav's QR passport instantly.",
                cta: "Verify QR passport",
                href: "/passport/aarav-sharma",
              },
            ].map((stage, idx) => (
              <motion.div
                key={stage.title}
                initial={{ opacity: 0.94, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col justify-between rounded-[24px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-7 space-y-7"
              >
                <div className="space-y-3">
                  <p className="text-sm font-semibold text-[#2563eb]">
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

        {/* Clean Continuous Standards Strip */}
        <div className="mt-20 border-y border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-5 overflow-hidden">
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

      {/* 4. Dark Architectural Trust Band */}
      <section id="trust" className="bg-[#14151a] text-white py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-16">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={FADE_UP}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-8"
          >
            <div className="max-w-2xl space-y-4">
              <h2 className="font-display text-3xl sm:text-[2.95rem] font-semibold tracking-[-0.035em] leading-[1.06] text-white">
                Built so campuses and employers can verify every claim.
              </h2>
              <p className="text-base text-white/75 leading-relaxed max-w-[58ch]">
                Every credential, eligibility decision, and AI recommendation leaves a clear audit trail with human oversight.
              </p>
            </div>
            <Link
              href="/passport/aarav-sharma"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#14151a] transition-colors duration-150 hover:bg-white/90 self-start lg:self-auto"
            >
              <QrCode className="h-4 w-4" />
              <span>Verify a public passport</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="grid gap-8 md:grid-cols-3 pt-4">
            {[
              {
                accent: "bg-[var(--deck-pink)]",
                title: "No AI-code detector guesswork",
                body: "Authorship is confirmed through repo-specific Code Defense vivas, commit coherence, and faculty or mentor review instead of unreliable detector scores.",
              },
              {
                accent: "bg-[var(--deck-yellow)]",
                title: "AI proposes, humans decide",
                body: "Every AI recommendation affecting student shortlists, risk alerts, or drive slots waits in a mandatory human review queue until signed off.",
              },
              {
                accent: "bg-[var(--deck-mint)]",
                title: "Tenant isolation and SHA-256 chain",
                body: "Row-Level Security keeps each campus and company strictly separated, while an append-only SHA-256 hash chain flags any single-character edit.",
              },
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0.94, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="rounded-[24px] border border-white/10 bg-white/[0.03] p-7 space-y-4"
              >
                <div className={`h-1 w-12 rounded-full ${item.accent}`} />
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
        className="bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] py-24 sm:py-32"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-14">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={FADE_UP}
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
          >
            <div className="max-w-2xl space-y-3">
              <h2 className="font-display text-3xl sm:text-[2.85rem] font-semibold tracking-[-0.035em] leading-[1.08]">
                Try any live workspace in one click.
              </h2>
              <p className="text-base text-[var(--ink-secondary)] leading-relaxed">
                Pick a pre-seeded campus or industry account below, or open a zero-login student QR passport directly.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm font-semibold">
              <Link
                href="/passport/aarav-sharma"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-white px-4 py-2 text-[var(--ink-primary)] shadow-[var(--shadow-xs)] hover:border-[#14151a] transition-colors"
              >
                <QrCode className="h-4 w-4" />
                <span>CS Passport (Aarav)</span>
              </Link>
              <Link
                href="/passport/meera-nair"
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-white px-4 py-2 text-[var(--ink-primary)] shadow-[var(--shadow-xs)] hover:border-[#14151a] transition-colors"
              >
                <QrCode className="h-4 w-4" />
                <span>CAD Passport (Meera)</span>
              </Link>
            </div>
          </motion.div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {personas.map((persona) => {
              const dotColor =
                persona.role === "student"
                  ? "bg-[#ec4899]"
                  : persona.role === "tp_officer"
                    ? "bg-[#eab308]"
                    : "bg-[#2563eb]";
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => onLaunchFeature(persona.landingHref, persona.id)}
                  className="group text-left flex items-center justify-between gap-4 rounded-[22px] border border-[var(--border-subtle)] bg-white p-6 shadow-[var(--shadow-xs)] transition-[border-color,transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:border-[#14151a]/40 hover:shadow-[var(--shadow-sm)] cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                      <p className="font-display text-base font-semibold tracking-[-0.015em] text-[var(--ink-primary)]">
                        {persona.label}
                      </p>
                    </div>
                    <p className="text-sm text-[var(--ink-muted)]">
                      {persona.subtitle}
                    </p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--ink-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink-primary)]" />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Calm Editorial Footer */}
      <footer className="bg-white">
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
                <ul className="space-y-2.5 text-[var(--ink-secondary)]">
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
                <ul className="space-y-2.5 text-[var(--ink-secondary)]">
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
                <ul className="space-y-2.5 text-[var(--ink-secondary)]">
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
