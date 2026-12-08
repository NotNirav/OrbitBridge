"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, QrCode } from "lucide-react";
import {
  FADE_UP,
  MARQUEE_ITEMS,
} from "@/components/landing/ecosystem-data";

export function LoopAndTrustSection({
  stats,
  onLaunchFeature,
}: {
  stats: {
    tenantsCount: number;
    bountiesCount: number;
    auditCount: number;
  };
  onLaunchFeature: (href: string, personaId?: string) => void;
}) {
  return (
    <>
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
    </>
  );
}
