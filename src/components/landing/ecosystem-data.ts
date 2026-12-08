import type { SuiteKey } from "@/components/landing/hero-section";

export interface EcosystemDetail {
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

export const ECOSYSTEM_DETAILS: EcosystemDetail[] = [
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

export const MARQUEE_ITEMS = [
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

export const FADE_UP = {
  hidden: { opacity: 0.94, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] as const },
  },
};
