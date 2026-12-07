"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  Building2,
  CheckCircle2,
  Cpu,
  GraduationCap,
  Lock,
  QrCode,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BRAND } from "@/config/brand";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type EcosystemKey = "student" | "campus" | "industry" | "trust";

interface EcosystemConfig {
  key: EcosystemKey;
  tabLabel: string;
  title: string;
  dailyHook: string;
  flowLabel: string;
  personaId?: string;
  accentTone: "primary" | "indigo" | "secondary" | "verified";
  headlines: Array<{
    num: string;
    title: string;
    pitch: string;
    href: string;
    personaId?: string;
    ctaLabel: string;
  }>;
  talkbackArsenal: string[];
}

const ECOSYSTEMS: EcosystemConfig[] = [
  {
    key: "student",
    tabLabel: "1. Student OS",
    title: "Student & Academic OS",
    dailyHook:
      "Learn daily on open-source roadmaps, prove your real work without AI-detector guesswork, and walk into drives ready.",
    flowLabel: "Roadmaps, Code Defense & Verified Proof",
    personaId: "persona-student-cs",
    accentTone: "primary",
    headlines: [
      {
        num: "01",
        title: "Interactive roadmap.sh-Style Career Roadmaps",
        pitch:
          "5 free open-source skill trees (Backend, Full-Stack, AI/Data, DevOps, Mechanical/CAD) with study streaks and auto-glowing Verified nodes.",
        href: "/student/roadmaps",
        personaId: "persona-student-cs",
        ctaLabel: "Try Roadmaps",
      },
      {
        num: "02",
        title: "Evidence-Gated Skill DNA + AI Code Defense",
        pitch:
          "Ingests live GitHub repos & non-CS CAD/lab portfolios; proves authorship with a 3-question repo viva instead of broken AI-code detectors.",
        href: "/student/defense",
        personaId: "persona-student-cs",
        ctaLabel: "Launch Code Defense",
      },
      {
        num: "03",
        title: "3-Round Monaco Mock Drive → 1-Click Resume",
        pitch:
          "Timed Aptitude + sandboxed Web Worker coding tests + AI Technical Interviewer -> generates a tailored QR-backed resume with zero PDF uploads.",
        href: "/student/mock-drive",
        personaId: "persona-student-cs",
        ctaLabel: "Open Mock Drive",
      },
    ],
    talkbackArsenal: [
      "Academic AI Study Copilot (flashcards + viva prep) & Graded Lab Vault",
      "Non-CS CAD / Wet-Lab / Business Portfolio Verification (Meera Nair)",
      "Campus Events with QR Attendance Auto-Skill-Minting",
      "Clash-Free GPU/Robotics Room Booking & AI Campus Helpdesk",
      "Transparent Rule-by-Rule Drive Eligibility & 1-Click Appeals",
      "DPDP 2023 Consent Vault & Instant GitHub Revocation",
    ],
  },
  {
    key: "campus",
    tabLabel: "2. Campus & T&P",
    title: "Campus & T&P Command Center",
    dailyHook:
      "Run placement targets, recruiter follow-ups, and bias-free policies from one unified institutional command room.",
    flowLabel: "Fairness Simulation & Clash-Free Drives",
    personaId: "persona-admin-apex",
    accentTone: "indigo",
    headlines: [
      {
        num: "01",
        title: "Digital Twin What-If & Four-Fifths (0.80) Fairness Simulator",
        pitch:
          "Slide CGPA cutoffs or simulate 2-week skill bootcamps to forecast placement lift AND flag gender/category/branch adverse impact before publishing.",
        href: "/admin/simulator",
        personaId: "persona-admin-apex",
        ctaLabel: "Run Fairness Sim",
      },
      {
        num: "02",
        title: "Cohort Skill-Gap Heatmap, Season Targets & Recruiter CRM",
        pitch:
          "Branch-by-branch verified skill gaps paired with department placement OKRs and private T&P recruiter follow-up pipelines.",
        href: "/admin",
        personaId: "persona-admin-apex",
        ctaLabel: "Open T&P Command",
      },
      {
        num: "03",
        title: "Autonomous AI Agents ('AI Helps, Human Decides')",
        pitch:
          "JD Demand Profiler, Risk Forecaster, and Drive Scheduler queue every recommendation into pending_human_review until an officer signs off.",
        href: "/admin/agents",
        personaId: "persona-admin-apex",
        ctaLabel: "Inspect Agent Queue",
      },
    ],
    talkbackArsenal: [
      "Declarative Versioned Eligibility Rules (v1.0, v1.1) with Snapshots",
      "Unified Clash-Free Master Calendar (Rooms + Events + Recruiter Drives)",
      "Formal Student Eligibility Appeals Queue with Reviewer Notes",
      "Bulk Recruiter Outreach Campaigns & Reply Tracking",
      "1-Click NAAC / NIRF Multi-Sheet Excel (.xlsx) & PDF Accreditation Export",
    ],
  },
  {
    key: "industry",
    tabLabel: "3. Industry Ops",
    title: "Industry Operations & Hiring OS",
    dailyHook:
      "Run daily ops targets, automate workflows, keep private hirer playbooks, and convert bottlenecks into vetted campus talent.",
    flowLabel: "Micro-Bounties & Automated Workflows",
    personaId: "persona-industry-nexus",
    accentTone: "secondary",
    headlines: [
      {
        num: "01",
        title: "Smart Inventory Forecasting → 1-Click Campus Micro-Bounties",
        pitch:
          "Detects SKU stockout & supplier lead-time anomalies and converts operational bottlenecks into scoped student sprints + pre-vetted hires.",
        href: "/industry",
        personaId: "persona-industry-nexus",
        ctaLabel: "Open Ops & Inventory",
      },
      {
        num: "02",
        title: "Visual Workflow Automation Studio (React Flow)",
        pitch:
          "Executable Trigger → Condition → Action DAG pipelines (reorder POs, bounty fast-tracks, ops alerts) with live step-by-step test runs.",
        href: "/industry/workflows",
        personaId: "persona-industry-nexus",
        ctaLabel: "Launch Workflow Studio",
      },
      {
        num: "03",
        title: "Hiring Playbook (OKRs, Tactics & Private Notes) + Explainable Talent",
        pitch:
          "Quarterly hiring OKRs, reusable role interview rubrics, strictly org-private candidate scorecards, and transparent Reason-Coded talent search.",
        href: "/industry/playbook",
        personaId: "persona-industry-nexus",
        ctaLabel: "Open Hiring Playbook",
      },
    ],
    talkbackArsenal: [
      "Multi-Sector Support: Cloud, FinTech, Biotech & AeroForge CAD/Manufacturing",
      "In-App Micro-Bounty Review with 1-Click Fast-Track to Hiring Drive",
      "Zero Black-Box Ranking: Clickable GitHub, Lab & Defense Proof Trails",
      "Inline Private Hirer Notes inside Talent Discovery Cards",
    ],
  },
  {
    key: "trust",
    tabLabel: "4. Public Trust",
    title: "Multi-Tenant Trust & Public Verification",
    dailyHook:
      "Verify any candidate's real proof or institutional cryptographic integrity in 3 seconds — zero login required.",
    flowLabel: "Zero-Login QR Passports & Audit Proof",
    accentTone: "verified",
    headlines: [
      {
        num: "01",
        title: "Zero-Login Public Skill Passport + Instant Credential Verifier",
        pitch:
          "Scannable QR profile (/passport/[handle]) with W3C Verifiable Credential JSON export plus a live tool to verify any VC or artifact hash.",
        href: "/passport/aarav-sharma",
        ctaLabel: "Open & Verify Passport",
      },
      {
        num: "02",
        title: "Live Multi-Tenant RLS & SHA-256 Hash-Chain Integrity Auditor",
        pitch:
          "Run a live security audit on demand to prove zero cross-tenant leakage between Apex & Horizon and catch single-character payload tampering.",
        href: "/admin/governance",
        personaId: "persona-admin-apex",
        ctaLabel: "Run Integrity Audit",
      },
    ],
    talkbackArsenal: [
      "India DPDP Act 2023 + Rules 2025 Granular Purpose Consent Vault",
      "Under-18 Zero Behavioral Monitoring Guardrail",
      "ESCO / O*NET / NSQF Standard Skill Taxonomy Mapping",
      "Zero-Crash Gemini API + Deterministic Fallback Engine",
      "Global Ctrl+K Command Bar Across All 4 Ecosystems",
    ],
  },
];

export default function LandingPage() {
  const router = useRouter();
  const { data, switchPersona, setCommandOpen } = useAppWorkspace();
  const [activeKey, setActiveKey] = useState<EcosystemKey>("student");

  const personas = data?.personas ?? [];
  const ws = data?.workspace;
  const activeEco =
    ECOSYSTEMS.find((e) => e.key === activeKey) ?? ECOSYSTEMS[0];

  async function tryLiveFeature(href: string, personaId?: string) {
    if (personaId) {
      await switchPersona(personaId, href);
      return;
    }
    router.push(href);
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      {/* 1. Sticky Minimal Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[var(--accent-primary)] text-white font-bold text-sm">
                OB
              </div>
              <span className="text-base font-bold tracking-tight">
                {BRAND.name}
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-5 text-xs font-medium text-[var(--ink-secondary)]">
              <a href="#loop" className="hover:text-[var(--accent-primary)]">
                How It Connects
              </a>
              <a href="#ecosystems" className="hover:text-[var(--accent-primary)]">
                4 Ecosystems
              </a>
              <a href="#story" className="hover:text-[var(--accent-primary)]">
                Real Loop
              </a>
              <a href="#demo" className="hover:text-[var(--accent-primary)]">
                Live Demo Dock
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCommandOpen(true)}
              className="gap-1.5 text-xs"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-mono">
                Ctrl+K
              </kbd>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/passport/aarav-sharma">Public Passport</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10 space-y-14">
        {/* 2. Hero + Interactive 4-Node Closed-Loop Flywheel */}
        <section id="loop" className="grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--ink-secondary)]">
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              Smart Campus + Industry Operations Ecosystem
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.12]">
              One Living OS Where{" "}
              <span className="text-[var(--accent-primary)]">Students Prove Skills</span>,{" "}
              <span className="text-[var(--accent-indigo)]">Campuses Run Fair Drives</span>, and{" "}
              <span className="text-[var(--accent-secondary)]">Industries Solve Live Ops</span>.
            </h1>

            <p className="text-sm sm:text-base text-[var(--ink-secondary)] leading-relaxed max-w-xl">
              Every suite delivers daily standalone value—career roadmaps, T&amp;P policy simulators, and industry hiring playbooks—while connecting into one cryptographically verifiable loop.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Button
                size="lg"
                onClick={() =>
                  tryLiveFeature("/student/roadmaps", "persona-student-cs")
                }
              >
                Explore Live Demo
                <ArrowRight className="h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#ecosystems">See All 4 Ecosystems ↓</a>
              </Button>
            </div>
          </div>

          {/* Interactive 4-Node Closed-Loop Hub */}
          <Card className="lg:col-span-6 shadow-[var(--shadow-sm)] bg-[var(--bg-surface)]">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm">
                  The OrbitBridge Closed Loop (Click Any Node)
                </CardTitle>
                <Badge variant="verified">Live Connected Backbone</Badge>
              </div>
              <CardDescription>
                Click any ecosystem node to inspect its 2–3 headline features below.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    {
                      key: "student" as const,
                      icon: GraduationCap,
                      title: "1. Student OS",
                      flow: "Roadmaps + Code Defense → Proof",
                      accent: "border-[var(--accent-primary)] bg-[var(--accent-soft)]",
                      iconColor: "text-[var(--accent-primary)]",
                    },
                    {
                      key: "campus" as const,
                      icon: Building2,
                      title: "2. Campus & T&P",
                      flow: "What-If Fairness + CRM → Drives",
                      accent: "border-[var(--accent-indigo)] bg-[var(--accent-indigo-soft)]",
                      iconColor: "text-[var(--accent-indigo)]",
                    },
                    {
                      key: "industry" as const,
                      icon: Cpu,
                      title: "3. Industry Ops",
                      flow: "Inventory + Playbook → Micro-Bounties",
                      accent: "border-[var(--accent-secondary)] bg-[var(--accent-secondary-soft)]",
                      iconColor: "text-[var(--accent-secondary)]",
                    },
                    {
                      key: "trust" as const,
                      icon: ShieldCheck,
                      title: "4. Public Trust",
                      flow: "QR Passports + RLS + SHA-256",
                      accent: "border-[var(--status-verified)] bg-[var(--status-verified-bg)]",
                      iconColor: "text-[var(--status-verified)]",
                    },
                  ] as const
                ).map((node) => {
                  const Icon = node.icon;
                  const isSelected = activeKey === node.key;
                  return (
                    <button
                      key={node.key}
                      type="button"
                      onClick={() => {
                        setActiveKey(node.key);
                        document
                          .getElementById("ecosystems")
                          ?.scrollIntoView({ behavior: "smooth" });
                      }}
                      className={`text-left rounded-[var(--radius-lg)] border p-4 transition-all cursor-pointer ${
                        isSelected
                          ? `${node.accent} shadow-xs`
                          : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-sm font-bold">
                          <Icon className={`h-4 w-4 ${node.iconColor}`} />
                          {node.title}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-[var(--ink-muted)]" />
                      </div>
                      <p className="text-xs text-[var(--ink-secondary)] mt-1.5">
                        {node.flow}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[11px] text-[var(--ink-secondary)] flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Ecosystem Signal:</strong> Industry bottlenecks → Campus Micro-Bounties → Student Skill DNA → Fairness-Verified Drives → Public QR Passport
                </span>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 3. Interactive 4-Ecosystem Spotlight (2-Tier Strategy) */}
        <section id="ecosystems" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                4 Ecosystems · 2–3 Headline Workflows Each
              </h2>
              <p className="text-sm text-[var(--ink-muted)]">
                Switch tabs to explore what each persona uses every day—plus the full Judge Talkback Arsenal built underneath.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {ECOSYSTEMS.map((eco) => {
                const active = eco.key === activeKey;
                return (
                  <button
                    key={eco.key}
                    type="button"
                    onClick={() => setActiveKey(eco.key)}
                    className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                        : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--accent-primary)]"
                    }`}
                  >
                    {eco.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <Card className="shadow-[var(--shadow-sm)]">
            <CardHeader className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-xl">{activeEco.title}</CardTitle>
                  <CardDescription className="text-sm mt-1">
                    <strong>Daily Hook:</strong> {activeEco.dailyHook}
                  </CardDescription>
                </div>
                <Badge variant="observed">{activeEco.flowLabel}</Badge>
              </div>
            </CardHeader>

            <CardContent className="p-6 grid gap-6 lg:grid-cols-12">
              {/* Left: 2-3 Headline Features */}
              <div className="lg:col-span-8 space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  Tier 1 · Headline Features
                </p>
                <div className="grid gap-3">
                  {activeEco.headlines.map((item) => (
                    <div
                      key={item.num}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 hover:border-[var(--accent-primary)] transition-colors"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-mono font-bold text-[var(--accent-primary)]">
                            {item.num}
                          </span>
                          <h3 className="text-sm font-bold text-[var(--ink-primary)]">
                            {item.title}
                          </h3>
                        </div>
                        <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                          {item.pitch}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        className="shrink-0"
                        onClick={() => tryLiveFeature(item.href, item.personaId)}
                      >
                        {item.ctaLabel} →
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Tier-2 Judge Talkback Arsenal */}
              <div className="lg:col-span-4 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Also Built In (Ask Us Anything)
                  </p>
                  <Badge variant="secondary">Live</Badge>
                </div>
                <ul className="space-y-2.5 text-xs text-[var(--ink-secondary)]">
                  {activeEco.talkbackArsenal.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-verified)] shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* 4. Follow One Real Story End-to-End */}
        <section id="story" className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">
              Follow One Real Loop End-to-End
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">
              Watch how standalone daily actions across 3 personas lock together into verified hiring outcomes.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <Badge variant="default" className="w-fit">Step 1 · Student</Badge>
                <CardTitle className="mt-1">Roadmap + AI Code Defense</CardTitle>
                <CardDescription>
                  Aarav tracks his open-source Backend Roadmap, syncs his public GitHub repo, and passes a 3-question Code Defense—turning his skill node Verified without AI-detector guesswork.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    tryLiveFeature("/student/roadmaps", "persona-student-cs")
                  }
                >
                  Walk Aarav&apos;s Step →
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Badge variant="observed" className="w-fit">Step 2 · Industry</Badge>
                <CardTitle className="mt-1">Micro-Bounty + Playbook</CardTitle>
                <CardDescription>
                  Nexus Cloud spots an inventory/queue bottleneck, launches a Micro-Bounty, runs its React Flow fast-track workflow, and records a private Hirer Note on Aarav.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    tryLiveFeature("/industry/playbook", "persona-industry-nexus")
                  }
                >
                  Open Nexus Playbook →
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Badge variant="verified" className="w-fit">Step 3 · Campus &amp; Public</Badge>
                <CardTitle className="mt-1">Fairness Sim + QR Passport</CardTitle>
                <CardDescription>
                  Apex T&amp;P checks Four-Fifths (0.80) fairness in the Digital Twin Simulator, approves the agent shortlist, and any employer verifies Aarav&apos;s W3C VC in 3 seconds.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button size="sm" variant="outline" asChild>
                  <Link href="/passport/aarav-sharma">Verify QR Passport →</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* 5. Zero-Wait Judge Demo Dock + Live Telemetry */}
        <section id="demo" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">
                Zero-Wait Judge Demo Dock
              </h2>
              <p className="text-sm text-[var(--ink-muted)]">
                Switch between isolated College &amp; Industry tenants with 1 click—or inspect zero-login public passports.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <Badge variant="secondary">{ws?.tenants.length ?? 6} Isolated Tenants</Badge>
              <Badge variant="secondary">{ws?.bounties.length ?? 4} Micro-Bounties</Badge>
              <Badge variant="verified">{ws?.auditLog.length ?? 4} SHA-256 Audit Entries</Badge>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {personas.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => switchPersona(p.id, p.landingHref)}
                className="text-left flex items-center justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-primary)] hover:bg-[var(--accent-soft)] transition-colors cursor-pointer"
              >
                <div>
                  <p className="text-xs font-bold text-[var(--ink-primary)]">
                    {p.label}
                  </p>
                  <p className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                    {p.subtitle}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-[var(--ink-muted)] shrink-0" />
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button variant="outline" size="sm" asChild>
              <Link href="/passport/aarav-sharma">
                <QrCode className="h-3.5 w-3.5" />
                CS Public Passport (Aarav)
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/passport/meera-nair">
                <QrCode className="h-3.5 w-3.5" />
                Non-CS CAD Passport (Meera)
              </Link>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/signup">Create Custom Account →</Link>
            </Button>
          </div>
        </section>

        {/* 6. Compact Trust & Compliance Footer Strip */}
        <footer className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-xs">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[var(--status-verified)] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Zero AI-Code Detectors</p>
                <p className="text-[var(--ink-muted)]">
                  Authorship proved via Code Defense + commit coherence.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Bot className="h-4 w-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">AI Helps, Human Decides</p>
                <p className="text-[var(--ink-muted)]">
                  Mandatory human approval gate on high-impact agent actions.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-[var(--accent-indigo)] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">PostgreSQL RLS Multi-Tenancy</p>
                <p className="text-[var(--ink-muted)]">
                  2 isolated colleges &amp; 4 private industry organizations.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Lock className="h-4 w-4 text-[var(--accent-secondary)] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">SHA-256 Audit + DPDP 2023</p>
                <p className="text-[var(--ink-muted)]">
                  Tamper-evident hash chain &amp; granular student consent.
                </p>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
