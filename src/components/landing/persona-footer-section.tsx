"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, QrCode } from "lucide-react";
import { BRAND } from "@/config/brand";
import { BrandMark } from "@/components/layout/brand-mark";
import type { DemoPersona } from "@/lib/data/seed-data";
import { FADE_UP } from "@/components/landing/ecosystem-data";

export function PersonaFooterSection({
  personas,
  onLaunchFeature,
}: {
  personas: DemoPersona[];
  onLaunchFeature: (href: string, personaId?: string) => void;
}) {
  return (
    <>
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
    </>
  );
}
