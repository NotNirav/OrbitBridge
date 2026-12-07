# Implementation Plan (v2) — OrbitBridge: Unified Smart Campus & Industry Ecosystem Platform

> **Brand Name**: **OrbitBridge** (centralized in `src/config/brand.ts`)  
> **Hackathon Track**: *Campus & Industries | Build Smarter Ecosystems*  
> **Core Strategy**: Don't build a narrow single-purpose tool — build a **complete, daily-use Campus + Industry Operating System** where everyday modules (*Academics, Events, Smart Campus Utilities, Business Ops, Inventory & Workflow Automation*) seamlessly feed our **two-steps-ahead differentiators** (*Evidence-Gated Skill DNA, AI Code Defense, Industry Micro-Bounties, Digital Twin What-If & Fairness Simulator, 3-Round Mock Drive, Autonomous Agent Control Room, and Public QR Skill Passport*).

---

## Goal Description

Most hackathon teams fall into one of two traps:
1. Building a **generic everyday app** (basic attendance/events/inventory dashboard) with zero breakthrough innovation, OR
2. Building a **narrow niche AI feature** that feels like a demo widget instead of a real platform people use every day.

We beat **both** groups by unifying a **full Campus OS + Industry Operations OS** around one shared **Live Intelligence & Verification Backbone**:
- Every **Campus Event / Hackathon check-in** and **Academic Lab submission** automatically enriches the student's **Evidence-Gated Skill Graph**.
- Every **Campus Room Booking** shares the exact same clash-free calendar engine as **Recruiter Placement Drives & Industry Workshops**.
- Every **Industry Operational Bottleneck / R&D Backlog** can be converted in 1 click into a **Campus Micro-Bounty**, closing the loop between business needs, industrial productivity, and verified campus talent.
- Everything is accelerated with **best-in-class open-source building blocks** (`shadcn/ui`, `React Flow`, `Monaco Editor`, `TanStack Table`, `Recharts`, `cmdk`, `SheetJS`, `qrcode.react`) so every module feels production-grade without reinventing the wheel.

---

## Platform Architecture: 4 Connected Ecosystem Suites

```mermaid
flowchart TB
  CMD["Global Ctrl+K Command Palette & Unified Role/Tenant Shell\n(Student • Faculty/Campus Admin • T&P Officer • Industry Operator/Recruiter)"]

  subgraph CAMPUS["1. Smart Campus Daily OS"]
    C1["Academic & Lab Hub\nAI Study Copilot • Notes/Flashcards • Lab Proof Uploads"]
    C2["Events, Clubs & Hackathons\nRegistrations • QR Attendance -> Auto Skill Proof"]
    C3["Campus Automation & Utilities\nSmart Room/Lab Booking • AI Helpdesk Triage • Digital ID"]
  end

  subgraph TALENT["2. Verified Skill & Placement Intelligence (Crown Jewel)"]
    T1["Evidence-Gated Skill DNA\nLive GitHub + Non-CS Proof • AI Code Defense • 1-Click Resume"]
    T2["3-Round AI Mock Drive & Roadmap\nAptitude • Monaco Code IDE • AI Interviewer • Learning Canvas"]
    T3["Digital Twin T&P Command Center\nWhat-If Policy/Fairness Sim (4/5ths) • Versioned Eligibility • NAAC/NIRF"]
  end

  subgraph INDUSTRY["3. Industry Operations & Hiring OS"]
    I1["Business Ops & Resource Intelligence\nKPI Analytics • Inventory/Supply Health • AI Bottleneck Alerts"]
    I2["Visual Workflow Automation Studio\nReact Flow Trigger -> Condition -> Action Pipelines"]
    I3["R&D Micro-Bounties & Verified Hiring\nTurn Ops/Tech Problems into Campus Sprints • Explainable Talent Match"]
  end

  subgraph TRUST["4. Multi-Tenant Trust, Agents & Public Layer"]
    G1["Autonomous Agent Control Room\nJD Profiler • Risk Forecaster • Ops Optimizer • Human Approval Gate"]
    G2["DPDP Consent Vault + SHA-256 Audit Chain + Live RLS Isolation Runner"]
    G3["Public Verified Skill Passport (/passport/[handle] + QR + W3C VC)"]
  end

  CMD --> CAMPUS & TALENT & INDUSTRY & TRUST
  C1 & C2 --> T1
  C3 <--> T3
  I1 & I2 --> I3
  I3 <--> T1
  I3 <--> T3
  TALENT & INDUSTRY --> G1 --> G2
  T1 --> G3
```

---

## Leveraging Battle-Tested Open-Source Libraries (Build Faster, Better, Zero Reinvention)

All packages install cleanly via `npm` (excluded from Git via `.gitignore` so complete source code stays **~1.5–3 MB**, effortlessly under the 10 MB GitHub limit with zero missing files):

| Capability | Open-Source Package | Where It Shines |
|---|---|---|
| **Component System & Modals** | `shadcn/ui` + `@radix-ui/*` + `lucide-react` | Enterprise-grade dialogs, drawers, tabs, popovers, accessible forms |
| **Global Command Palette** | `cmdk` | `Ctrl+K` instant navigation, search students/bounties/rooms/workflows anywhere |
| **Interactive Node Canvases** | `@xyflow/react` (React Flow) | 1) Interactive **Verified Skill Dependency Graph**, 2) **Industry Visual Workflow Automation Builder**, 3) **Learning Path Canvas** |
| **In-Browser Code IDE** | `@monaco-editor/react` | Real VS Code editor inside **Mock Drive Machine Test** & **Industry Micro-Bounty Sandbox** |
| **Enterprise Data Grids** | `@tanstack/react-table` | Sortable/filterable Student Cohorts, Recruiter Talent Search, Inventory/Asset Ledgers, Audit Logs |
| **Charts & Heatmaps** | `recharts` | Cohort Skill Heatmaps, What-If Fairness Curves, Business Ops Revenue/Inventory Trends, Placement Forecasts |
| **Exports (Excel / PDF / QR)** | `xlsx` (SheetJS), `qrcode.react`, printable PDF view | 1-click **NAAC/NIRF Excel reports**, Ops CSV exports, **QR Attendance & Public Skill Passport**, **1-Click Dynamic Resume** |
| **Validation & Forms** | `zod` + `react-hook-form` | Strict API & form schema validation (Medium-Impact security + code quality) |
| **Testing** | `vitest` + `@testing-library/react` | Automated tests for every core engine, workflow runner, fairness math, hash-chain, and RLS isolation |

---

## Detailed Feature Breakdown by Workspace

### 1. Unified Shell & Instant Demo Gateway (`/`)
- **Landing Showcase**: Visual overview of the dual Campus ↔ Industry Ecosystem + live interactive counters + **1-Click Persona Switcher** (*Student*, *Campus/T&P Admin*, *Industry Operator/Recruiter*, *Public Skill Passport*) alongside real Supabase Auth (`/login`, `/signup`).
- **Global `Ctrl+K` Command Bar**: Jump straight to any student, drive, micro-bounty, room booking, workflow, or AI agent action.
- **Multi-Tenant College & Company Switcher**: Pre-seeded with 2 isolated Colleges (*Apex Institute of Technology* & *Horizon University*) + 4 Industry Organizations (*Nexus Cloud Systems*, *FinGrid Analytics*, *AeroForge Manufacturing*, *MedNova Labs*) — proving true cross-industry applicability beyond just software!

---

### 2. Student & Academic Workspace (`/student/*`)
Combines **everyday campus life** with **career superpowers**:
- **`/student` — Unified Student Command Home**: Today's campus schedule, upcoming events/drives, AI study reminders, live Skill DNA summary, and unread notifications.
- **`/student/skills` — Live Evidence-Gated Skill DNA & Interactive Graph (React Flow)**:
  - Live **GitHub REST API** ingestion for *any* public username (repos, languages, commit coherence, file inspection).
  - **Non-CS Evidence Vault**: Upload lab reports, CAD/design/business case portfolios, certificates, or hackathon awards for mentor attestation.
  - Strict state machine (`Claimed → Observed → Evidence-Linked → Verified → Expired`) mapped to **ESCO / O\*NET / NSQF** + W3C Verifiable Credential JSON export.
- **`/student/defense` — AI "Code Defense" Verifier**: Picks real code/commits from a synced GitHub repo → asks 3 contextual architecture/debugging questions → passing upgrades skill to `Verified (Defended)` with auditable transcript.
- **`/student/academics` — Academic Assistance & AI Study Copilot**:
  - Upload or select course syllabus/notes/lab briefs → generate grounded summaries, spaced-repetition flashcards, viva practice questions, and deadline trackers.
  - Submit graded lab projects directly into the Evidence Vault so coursework becomes verified skill proof!
- **`/student/campus` — Events, Hackathons & Campus Utilities**:
  - Browse & RSVP to campus hackathons, industry workshops, and club events; **QR Attendance Check-in** automatically awards `Observed/Verified` skill proof.
  - **Smart Room/Lab Booking** (book study rooms, robotics/GPU labs with live availability) + **Campus AI Helpdesk** (submit IT/hostel/academic tickets with AI auto-categorization & SLA tracking).
- **`/student/mock-drive` — 3-Round AI Mock Drive & Learning Path**:
  - Round 1: Adaptive timed Aptitude.
  - Round 2: **Monaco Editor** in-browser Coding Machine Test with sandboxed Web Worker execution against visible + hidden test cases.
  - Round 3: Role-specific AI Technical Interviewer (Gemini + deterministic fallback).
  - Generates Diagnostic Report + interactive **Proof-Creating Learning Roadmap** wired straight to relevant **Industry Micro-Bounties**.
- **`/student/bounties` — Industry Micro-Bounties**: Solve real company engineering, data, or business optimization sprints → earn Industry-Verified Proof + fast-track shortlist badge.
- **`/student/drives` & `/student/resume` & `/student/privacy`**:
  - Upcoming drives with transparent rule-by-rule Eligibility Check + 1-Click Appeals.
  - **1-Click Dynamic Tailored Resume** (zero PDF upload; tailored to target role + embedded QR Passport).
  - **DPDP Consent Vault** (granular toggles, instant GitHub revocation, plain-language score explanations, data export).

---

### 3. Campus & T&P Command Center (`/admin/*`)
Unifies **Campus Operations + Placement Intelligence + Institutional Governance**:
- **`/admin` — Campus & Placement Executive Dashboard**:
  - Unified KPIs: Placement Rate, Verified Skill Coverage, Skill-Gap Closure Rate, Shortlist-to-Offer Ratio, Campus Facility Utilization, Active Events, Helpdesk SLA Health.
  - Interactive **Cohort Skill-Gap Heatmap** across batch, branch, and college.
- **`/admin/simulator` — "Digital Twin" What-If Policy & Fairness Simulator**:
  - Declarative **Versioned Eligibility Rules** (`v1.0`, `v1.1` — CGPA, backlogs, required verified skills, branch, offer caps).
  - Interactive What-If sliders (cutoff changes + simulated 2-week targeted skill bootcamps) computing live **Projected Placement Rate**, **At-Risk Students**, and **Four-Fifths (80%) Fairness Impact Ratio** across gender/category/branch *before* publishing!
- **`/admin/campus-ops` — Unified Campus Operations & Drive Scheduler**:
  - Single **Clash-Free Master Calendar** unifying Recruiter Drives, Campus Events/Hackathons, and Auditorium/Lab Room Bookings.
  - Manage Campus Helpdesk Queue (AI-triaged tickets), Event QR Check-in Generator, Bulk Recruiter Email Campaigns (with reply tracking), Eligibility Appeals Queue, and Mock Drive Question Bank.
- **`/admin/agents` — Autonomous Agent Control Room**:
  - Trigger & monitor 4 AI Agents (*JD Demand Profiler*, *Predictive Placement Risk Forecaster*, *Clash-Free Drive & Room Scheduler*, *Campus Helpdesk & Ops Optimizer*).
  - Mandatory **Human-in-the-Loop Approval Queue**: every proposal affecting candidacy, at-risk status, or scheduling requires T&P Officer Approve/Override + reason note.
- **`/admin/governance` — Trust, Security & NAAC/NIRF Accreditation Suite**:
  - **1-Click NAAC / NIRF Excel (`xlsx`) & PDF Report Export** (placement stats, salary bands, branch outcomes, before-vs-after training lift).
  - Live **"Run RLS & Hash-Chain Integrity Audit"** button proving cross-tenant isolation & append-only SHA-256 audit log integrity on demand.

---

### 4. Industry Operations & Hiring OS (`/industry/*`)
Elevates the **Industrial/Business vertical** from "just a recruiter tab" into a **genuine Business & Workforce Intelligence Platform**:
- **`/industry` — Industry Operations & Business Analytics Hub**:
  - Live executive KPIs: Operational Efficiency Score, Active Project/Sprint Velocity, **Smart Inventory & Resource Health** (stock levels, reorder alerts, supplier lead-time anomalies, demand forecasting), and **Workforce Skill Readiness** (internal team vs. market demand).
  - **AI Decision Intelligence Panel**: Plain-language operational recommendations ("3 critical PCB/cloud-GPU SKUs projected to stock out in 9 days — auto-trigger reorder or reassign budget", "28% SQL/DevOps bandwidth gap for Q3 delivery — launch Campus Micro-Bounty").
- **`/industry/workflows` — Visual Workflow Automation Studio (React Flow)**:
  - Drag-and-drop / template-based node workflow builder connecting **Triggers** (*Low Inventory Threshold*, *New Bounty Submission Passed*, *Campus Drive Confirmed*, *SLA Breach*) → **Conditions** (*Confidence ≥ 85%*, *Cost > ₹50k*) → **Actions** (*Auto-Fast-Track Candidate*, *Create Reorder PO*, *Send Alert / Webhook*, *Route to Human Approval*).
  - Includes a live **"Test-Run Workflow"** simulator that executes the DAG step-by-step, logs every node execution to the audit trail, and triggers real DB side effects!
- **`/industry/bounties` — R&D Micro-Bounties & Problem Sprints**:
  - Convert real operational or engineering problems into scoped Campus Micro-Bounties with automated rubrics, review submissions in-app, award **Industry-Verified Skill Proof**, and 1-click **Fast-Track to Hiring Pipeline**.
- **`/industry/talent` — Explainable Verified Talent Discovery & Drive Pipeline**:
  - Search multi-campus verified talent by ESCO/O\*NET skills, Code Defense status, and bounty wins.
  - Every candidate card displays transparent **Reason Codes + Clickable Proof Trails** (zero secret black-box ranking), plus Campus Drive slot booking, interview scorecards, and offer tracking.

---

### 5. Public Verified Skill Passport (`/passport/[handle]`)
- Zero-login, shareable public profile with scannable QR code, interactive evidence trail (GitHub commits, Code Defense transcript, Industry Bounties, Campus Events/Labs), W3C Verifiable Credential JSON export, and cryptographic verification badge.

---

## Database Schema & Multi-Tenant Security (Supabase PostgreSQL)

All tables enforce **PostgreSQL Row-Level Security (RLS)** scoped by `tenant_id` (College or Industry Org) with hierarchical roles (`university → college → department → officer`, `student`, `industry_admin`, `recruiter`):

1. **Core Multi-Tenant & Auth**: `tenants` (`type: 'college' | 'industry'`), `profiles`, `tenant_memberships`
2. **Evidence-Gated Skill Graph**: `skill_taxonomy` (ESCO/O\*NET/NSQF), `student_skills`, `skill_evidence`, `code_defense_sessions`
3. **Smart Campus OS**: `campus_events`, `event_registrations`, `campus_resources` (rooms/labs/equipment), `resource_bookings`, `helpdesk_tickets`, `academic_submissions`
4. **Industry Operations OS**: `inventory_assets` (SKUs, stock levels, reorder points, suppliers), `ops_metrics_snapshots`, `automation_workflows`, `workflow_runs`
5. **Campus ↔ Industry Bridge**: `industry_bounties`, `bounty_submissions`, `placement_drives`, `eligibility_rule_versions`, `drive_applications`, `eligibility_appeals`
6. **Mock Drives & Learning**: `mock_question_bank`, `mock_drive_attempts`, `learning_paths`, `learning_tasks`
7. **Agents, Privacy & Tamper-Evident Audit**: `agent_proposals`, `outreach_campaigns`, `consent_records`, `audit_log` (append-only DB trigger + SHA-256 `prev_hash`/`entry_hash`)

---

## Phased Build Plan

| Phase | Scope | Key Deliverables |
|---|---|---|
| **Phase 0** | Git Compliance & Scaffold | `git init -b main`, connect public GitHub repo (1 branch only), scaffold Next.js + TS + Tailwind + `shadcn/ui` + `tokens.css` (ready for Dribbble inspo) + Vitest |
| **Phase 1** | Database, RLS, Seed & Hybrid Auth | `001_initial_schema.sql` + `seed.sql` (2 Colleges, 4 Industries, 30+ students across CS & non-CS branches, events, rooms, inventory SKUs, workflows, drives, bounties) + Hybrid Auth & 1-Click Persona Switcher |
| **Phase 2** | Pure Tested Core Engines | Skill Graph + Expiry + W3C VC, Versioned Eligibility, 4/5ths Fairness + What-If Simulator, Workflow DAG Executor, Inventory Forecasting, Clash-Free Scheduler, SHA-256 Audit Chain, NAAC/NIRF SheetJS Exporter — all backed by Vitest tests |
| **Phase 3** | Live Connectors & AI Agents | Live GitHub REST ingestion, Gemini API + Deterministic Fallback (Code Defense, Study Copilot, Mock Interviewer, JD Profiler, Ops Advisor), Monaco + Web Worker Code Runner, Live RLS/Hash-Chain Integrity Endpoint |
| **Phase 4** | Full 4-Suite Platform UI | Landing + `Ctrl+K` Command Bar, Student & Academic OS, Campus & T&P Command Center, Industry Operations & Workflow Studio, Public `/passport/[handle]` |
| **Phase 5** | Dribbble Visual Polish, Docs & Deploy | Apply user's Dribbble visual theme via `tokens.css`, write comprehensive `README.md`, run full test + build + repo compliance audit (`< 10 MB`, 1 branch), deploy live to Vercel |

---

## User Review Required

> [!IMPORTANT]
> **Compliance & Repo Hygiene Note**
> Keeping `node_modules`, `.next`, and `.env*` in `.gitignore` ensures our **complete source code** stays around **1.5–3 MB** on GitHub (well under the 10 MB cap) while giving judges 100% of the buildable code and letting Vercel deploy straight from GitHub cleanly. Remember to keep **only ONE branch (`main`)** on the remote!

> [!NOTE]
> **Next Inputs Needed from You**
> 1. **Pick a Product Name** (from the shortlist presented in chat, or share your own).
> 2. **Approve this upgraded Platform Plan (v2)** (or request any adjustments).
> 3. Whenever ready to kick off **Phase 0**, share your **public GitHub repo URL** (and later Supabase + Gemini keys + Dribbble visual inspo).

---

## Verification Plan

### Automated Tests (`npm run test` via Vitest)
- `tests/skill-graph.test.ts`: Evidence-gating invariant, expiry transitions, W3C VC schema.
- `tests/eligibility.test.ts`: Versioned rules, reproducible decisions, failed-rule reason codes.
- `tests/fairness-simulator.test.ts`: Four-Fifths (0.80) adverse-impact calculation & What-If bootcamp/cutoff modeling.
- `tests/workflow-engine.test.ts`: Visual Workflow DAG execution (trigger → condition → action) & inventory reorder alerting.
- `tests/scheduler.test.ts`: Unified clash-free scheduling across campus rooms, events, and recruiter drives.
- `tests/audit-chain.test.ts`: SHA-256 hash-chain integrity & single-character tamper detection.
- `tests/rls-isolation.test.ts`: Cross-tenant isolation verification between Tenant A and Tenant B.

### Build & Compliance Verification
- `npx tsc --noEmit`, `npm run lint`, `npm run build` — zero errors.
- `git branch -a` — verifies strictly **one branch (`main`)**.
- Repo size audit — confirms tracked repository size `< 10 MB` with complete source code intact.

### Live End-to-End Walkthrough (Deployed Vercel URL)
1. **Campus Daily Loop**: RSVP to a Hackathon & scan/trigger QR attendance → verify skill auto-updates → submit Lab project in Academic Hub → test AI Study Copilot → book a GPU lab room without clashes.
2. **Verified Talent Loop**: Ingest any real GitHub handle → pass **AI Code Defense** → complete 3-round **Mock Drive** (Monaco IDE) → generate 1-click resume → open `/passport/[handle]` in incognito.
3. **Industry Operations Loop**: Inspect Inventory & Ops Dashboard → trigger a low-stock / bounty-pass workflow in the **Visual Workflow Automation Studio** (React Flow) → post a Micro-Bounty → discover verified students with plain-language Reason Codes.
4. **T&P & Governance Loop**: Run What-If Simulator (verify 4/5ths Fairness alert) → approve an AI Agent proposal in Human-in-the-Loop queue → click **Run Security & RLS Integrity Audit** → download 1-click NAAC/NIRF Excel report.
