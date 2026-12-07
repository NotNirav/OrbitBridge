"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  Code2,
  Cpu,
  GraduationCap,
  Lock,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";
import { BRAND } from "@/config/brand";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LandingPage() {
  const { data, switchPersona, setCommandOpen } = useAppWorkspace();
  const personas = data?.personas ?? [];
  const ws = data?.workspace;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--accent-primary)] text-white font-bold text-sm">
              OB
            </div>
            <div>
              <span className="text-base font-bold text-[var(--ink-primary)]">
                {BRAND.name}
              </span>
              <p className="text-[11px] text-[var(--ink-muted)] hidden sm:block">
                {BRAND.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCommandOpen(true)}
              className="gap-1.5 text-xs"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Command Bar</span>
              <kbd className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-mono">
                Ctrl+K
              </kbd>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/passport/aarav-sharma">Public Passport</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/login">Sign In / Personas</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10 space-y-12">
        {/* Hero Section */}
        <section className="grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="verified">Evidence-Gated Skill Graph</Badge>
              <Badge variant="observed">Four-Fifths (0.80) Fairness</Badge>
              <Badge variant="indigo">DPDP 2023 + SHA-256 Audit</Badge>
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--ink-primary)] leading-[1.12]">
              One Unified Operating System for{" "}
              <span className="text-[var(--accent-primary)]">Smart Campuses</span> &{" "}
              <span className="text-[var(--accent-secondary)]">Industry Ops</span>.
            </h1>
            <p className="text-base text-[var(--ink-secondary)] max-w-2xl leading-relaxed">
              {BRAND.shortDescription} Campus lab submissions and QR hackathon check-ins automatically verify Skill DNA; industry operational bottlenecks convert in 1 click into Campus Micro-Bounties.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" onClick={() => switchPersona("persona-student-cs", "/student")}>
                Launch Student OS
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => switchPersona("persona-admin-apex", "/admin")}
              >
                Open T&P Command Center
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => switchPersona("persona-industry-nexus", "/industry")}
              >
                Explore Industry Ops OS
              </Button>
            </div>

            {/* Live Ecosystem Telemetry Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <p className="text-xs text-[var(--ink-muted)]">Isolated Tenants</p>
                <p className="text-xl font-bold mt-0.5">{ws?.tenants.length ?? 6}</p>
                <p className="text-[11px] text-[var(--status-verified)]">2 Colleges · 4 Industries</p>
              </div>
              <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <p className="text-xs text-[var(--ink-muted)]">Active Micro-Bounties</p>
                <p className="text-xl font-bold mt-0.5">{ws?.bounties.length ?? 4}</p>
                <p className="text-[11px] text-[var(--ink-muted)]">CS, Data, CAD, Ops</p>
              </div>
              <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <p className="text-xs text-[var(--ink-muted)]">Taxonomic Skills</p>
                <p className="text-xl font-bold mt-0.5">{ws?.skillTaxonomy.length ?? 14}</p>
                <p className="text-[11px] text-[var(--ink-muted)]">ESCO / O*NET / NSQF</p>
              </div>
              <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
                <p className="text-xs text-[var(--ink-muted)]">Audit Chain Entries</p>
                <p className="text-xl font-bold mt-0.5">{ws?.auditLog.length ?? 4}</p>
                <p className="text-[11px] text-[var(--status-verified)]">SHA-256 Verified</p>
              </div>
            </div>
          </div>

          {/* 1-Click Judge Persona Gateway */}
          <Card className="lg:col-span-5 shadow-[var(--shadow-sm)]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
                  1-Click Persona & Tenant Switcher
                </CardTitle>
                <Badge variant="secondary">Zero-Wait Demo</Badge>
              </div>
              <CardDescription>
                Switch between Student (CS & Non-CS), isolated College Admins, and Industry Operators instantly.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              {personas.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => switchPersona(p.id, p.landingHref)}
                  className="w-full text-left flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
                >
                  <div>
                    <p className="text-xs font-semibold text-[var(--ink-primary)]">
                      {p.label}
                    </p>
                    <p className="text-[11px] text-[var(--ink-muted)]">{p.subtitle}</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-[var(--ink-muted)] shrink-0" />
                </button>
              ))}
              <div className="pt-2 flex items-center justify-between text-xs">
                <Link
                  href="/passport/meera-nair"
                  className="text-[var(--accent-primary)] font-medium hover:underline flex items-center gap-1"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  View Non-CS CAD Passport (Meera)
                </Link>
                <Link
                  href="/signup"
                  className="text-[var(--ink-secondary)] hover:underline"
                >
                  Create Real Account →
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 4 Connected Ecosystem Suites */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-[var(--ink-primary)]">
              Four Interconnected Ecosystem Suites
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              Every daily workflow generates auditable trust across students, universities, and industry partners.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <GraduationCap className="h-5 w-5 text-[var(--accent-primary)] mb-1" />
                <CardTitle>1. Student & Academic OS</CardTitle>
                <CardDescription>
                  Live GitHub + Non-CS Vault, AI Code Defense, Study Copilot, QR Events, Room Booking, 3-Round Monaco Mock Drive & DPDP Consent.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/student" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                  Enter Student OS →
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Building2 className="h-5 w-5 text-[var(--accent-indigo)] mb-1" />
                <CardTitle>2. Campus & T&P Center</CardTitle>
                <CardDescription>
                  Cohort Skill-Gap Heatmaps, Digital Twin What-If & Four-Fifths Fairness Simulator, Clash-Free Master Calendar, NAAC/NIRF Export.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/admin" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                  Enter T&P Command →
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Cpu className="h-5 w-5 text-[var(--accent-secondary)] mb-1" />
                <CardTitle>3. Industry Ops & Hiring</CardTitle>
                <CardDescription>
                  Smart Inventory Forecasting, React Flow Workflow Automation Studio, R&D Micro-Bounties & Explainable Verified Talent Discovery.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/industry" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                  Enter Industry OS →
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <ShieldCheck className="h-5 w-5 text-[var(--status-verified)] mb-1" />
                <CardTitle>4. Trust, Agents & Passports</CardTitle>
                <CardDescription>
                  Human-in-the-Loop Agent Control Room, Live RLS + SHA-256 Integrity Auditor & Public Zero-Login QR Skill Passports with W3C VC.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/admin/governance" className="text-xs font-semibold text-[var(--accent-primary)] hover:underline">
                  Inspect Governance →
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Architectural Guarantees */}
        <section className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-[var(--status-verified)] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">Zero AI-Detector Fallacies</p>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Authorship proven via 3-question AI Code Defense & commit coherence—never unreliable AI-code %.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Bot className="h-5 w-5 text-[var(--accent-primary)] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">AI Helps, Human Decides</p>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Every high-impact agent proposal stays in `pending_human_review` until an officer signs off.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Workflow className="h-5 w-5 text-[var(--accent-indigo)] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">Closed-Loop Industry Bounties</p>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Convert supply-chain or engineering bottlenecks straight into verifiable student sprints.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Lock className="h-5 w-5 text-[var(--accent-secondary)] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">Multi-Tenant RLS + SHA-256</p>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  Strict college/industry tenant isolation + append-only cryptographic audit chain.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
