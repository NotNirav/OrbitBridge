# OrbitBridge — Smart Campus Intelligence & Industry-Connected Placement Ecosystem

> **One-Sentence Value Proposition**: OrbitBridge is a multi-tenant **Smart Campus** platform that unifies daily academic & campus operations, evidence-gated skill verification (for both CS and non-CS disciplines), Four-Fifths (`0.80`) fairness-checked Training & Placement governance, and an integrated Industry-Partner Portal under one cryptographically auditable backbone.

[![Vertical: Campus](https://img.shields.io/badge/Vertical-Campus-2563EB)](#2-chosen-vertical)
[![Live Demo](https://img.shields.io/badge/Live_App-orbitbridge--ten.vercel.app-047857)](https://orbitbridge-ten.vercel.app)
[![Demo Video](https://img.shields.io/badge/Demo_Video-YouTube-FF0000)](https://youtu.be/lPfHONSBOKc)
[![Next.js](https://img.shields.io/badge/Next.js-15.3-black)](#7-technology-stack)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8_Strict-3178C6)](#7-technology-stack)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_RLS-3ECF8E)](#7-technology-stack)
[![Vitest](https://img.shields.io/badge/Vitest-14_Suites_%7C_41_Tests_Passing-6E9F18)](#12-screenshots-sample-inputsoutputs--testing-evidence)

**Quick Links for Evaluators:** [Live Application](https://orbitbridge-ten.vercel.app) · [Demo Video Walkthrough](https://youtu.be/lPfHONSBOKc) · [Public Sample Passport (CS)](https://orbitbridge-ten.vercel.app/passport/aarav-sharma) · [Public Sample Passport (Non-CS)](https://orbitbridge-ten.vercel.app/passport/meera-nair) · [Technical Architecture](./ARCHITECTURE.md) · [LLM Project Summary (`llms.txt`)](./llms.txt)

---

## 1. Project Title

**OrbitBridge — Smart Campus Intelligence & Industry-Connected Placement Ecosystem**

OrbitBridge replaces fragmented college ERPs, spreadsheet-driven Training & Placement (T&P) cells, and unverified student resumes with a single multi-tenant Campus OS. Students build cryptographically verifiable, evidence-backed skill credentials; Campus & T&P Admins run clash-free operations, simulate placement fairness before publishing rules, and approve human-in-the-loop AI proposals; and invited Industry Partners connect directly into the campus via scoped micro-bounties and explainable talent matching.

---

## 2. Chosen Vertical

- **Chosen Vertical**: **Campus**
- **Hackathon Problem Statement**: *Build Smarter Ecosystems (Campus Vertical)*
- **Why OrbitBridge Directly Solves the Campus Vertical**:
  - **Student & Academic OS (`/student/*` — 11 pages)**: Replaces disconnected student portals with one daily-use campus workspace covering Academic Study Copilot, lab/CAD/biotech proof submissions, clash-free campus room & lab bookings, QR workshop/event check-ins, SLA-triaged AI campus helpdesk, interactive Skill DNA & Career Roadmaps, AI Code Defense, 3-round Monaco Mock Drives, transparent placement drive eligibility with formal appeals, dynamic resumes, and India DPDP Act 2023 privacy controls.
  - **Campus & T&P Command Center (`/admin/*` — 5 pages)**: Equips college administrators and T&P officers with cohort readiness telemetry, a **Digital Twin What-If & Four-Fifths (`0.80`) Fairness Simulator** for placement cutoffs, a **Human-in-the-Loop AI Agent Control Room** (4 campus agents requiring explicit human sign-off), clash-free master campus scheduling, live multi-tenant PostgreSQL RLS + SHA-256 audit-chain verification, and 1-click **NAAC/NIRF `.xlsx` accreditation exports**.
  - **Zero-Login Student Skill Passport (`/passport/[handle]`)**: Lets every student share a tamper-evident public credential page with a scannable QR code, ESCO/O\*NET/NSQF taxonomy mapping, and W3C Verifiable Credential v2.0 JSON verification.
  - **Campus Industry-Partner Portal (`/industry/*` — 5 pages)**: Connects campus hiring and R&D partners directly into the college ecosystem so real operational bottlenecks become scoped **Campus Micro-Bounties**, winning student solutions automatically verify campus skills, and partner recruiters review students using explainable, reason-coded evidence instead of black-box resume filters.

---

## 3. Problem Identified

Modern college campuses suffer from severe operational fragmentation, unverifiable student credentials, and opaque placement governance:

| Campus Stakeholder | Concrete Real-World Pain Point | Why Existing Campus Tools Fail |
|---|---|---|
| **Students (CS & Non-CS)** | Self-reported resumes lack verifiable proof; non-CS students (Mechanical, ECE, Biotech, Business) are systematically overlooked by GitHub-only screening tools; opaque placement cutoffs provide no reason codes or appeal path. | Generic job portals accept unverified claims; "AI-code detector" tools suffer high false-positive rates and penalize legitimate builders; legacy college ERPs isolate academics from career readiness. |
| **Campus Admins & T&P Cells** | Placement drives, lab bookings, and workshops collide across disconnected spreadsheets; rigid CGPA/backlog cutoffs silently introduce demographic bias across branches and cohorts; NAAC/NIRF accreditation reporting requires weeks of manual reconciliation. | Legacy campus ERPs lack clash-free unified scheduling, pre-publication fairness simulation, human-in-the-loop AI governance, multi-tenant isolation, and tamper-evident audit trails. |
| **Campus Industry & Hiring Partners** | Partner recruiters waste screening cycles on inflated resumes with zero proof of authorship; campus-industry R&D collaboration is ad hoc and disconnected from real operational problems. | Traditional ATS systems act as unexplainable black boxes without clickable proof links, fairness checks, or closed-loop campus micro-projects. |

---

## 4. Target Audience

OrbitBridge serves **three primary campus ecosystem personas** across isolated multi-tenant institutions (all immediately testable via the **1-Click Demo Persona Switcher** on the homepage or `Ctrl+K` command bar):

1. **College Students — CS & Non-CS Disciplines (`/student`)**
   - *Seeded Personas*: `Aarav Sharma` (CS, Apex Institute of Technology) & `Meera Nair` (Mechanical/CAD Non-CS, Apex Institute of Technology).
   - *Core Workflows*: Build an evidence-gated Skill DNA graph; ingest public GitHub repositories or submit non-CS lab/CAD/biotech portfolios; verify authorship via **AI Code Defense**; follow 5 open-source Career Roadmaps; practice 3-round **Monaco Mock Drives**; solve **Campus Micro-Bounties**; book campus rooms; check in to QR events; inspect drive eligibility & file formal appeals; manage DPDP 2023 consent toggles.
2. **Campus Administrators & Training & Placement (T&P) Officers (`/admin`)**
   - *Seeded Personas*: `Dr. Kavita Rao` (Apex Institute of Technology — Tenant A) & `Prof. Vikram Menon` (Horizon University — Isolated Tenant B, demonstrating zero cross-tenant data leakage).
   - *Core Workflows*: Monitor branch placement progress & recruiter CRM; simulate CGPA/backlog/bootcamp policy changes in the **Digital Twin What-If & Four-Fifths (`0.80`) Fairness Simulator** before publishing versioned eligibility rules; approve or override **Human-in-the-Loop AI Agent** proposals; resolve helpdesk SLAs & clash-free campus schedules; verify live RLS isolation & SHA-256 audit chain integrity; download multi-sheet **NAAC/NIRF `.xlsx`** accreditation reports.
3. **Campus Industry Partners & Hiring Teams (`/industry`)**
   - *Seeded Personas*: `Rohan Mehta` (Nexus Cloud Systems) & `Ananya Iyer` (AeroForge Manufacturing).
   - *Core Workflows*: Monitor partner operational bottlenecks (SKU stockouts & supplier lead-time anomalies) and convert them into scoped **Campus Micro-Bounties**; run visual **Trigger → Condition → Action** automation DAGs with human-approval gates; manage tenant-isolated Hiring Playbooks & private hirer notes; discover verified cross-campus talent via explainable reason-coded matching and zero-login QR Skill Passports.

---

## 5. Proposed Solution

**OrbitBridge** unifies four interconnected suites around a single **pure TypeScript domain engine layer** (`src/lib/engines/`), **PostgreSQL Row-Level Security (RLS)** (`supabase/migrations/`), and an **append-only SHA-256 hash-chained audit trail**:

```mermaid
flowchart TB
  CMD["Global Ctrl+K Command Palette & Hybrid Auth / 1-Click Persona Switcher"]
  CAMPUS["Suite 1: Student & Academic OS (/student)\nSkill DNA Graph · Career Roadmaps · AI Code Defense · Monaco Mock Drive\nStudy Copilot · Clash-Free Campus & Rooms · Micro-Bounties · DPDP Vault"]
  ADMIN["Suite 2: Campus & T&P Command Center (/admin)\nT&P Dashboard & Recruiter CRM · What-If 4/5ths Fairness Simulator\nHuman-in-the-Loop Agent Control Room · Campus Ops · NAAC/NIRF Governance"]
  INDUSTRY["Suite 3: Campus Industry-Partner Portal (/industry)\nPartner Bottleneck Telemetry · React Flow Workflow Studio\nPrivate Hiring Playbook · Explainable Talent Discovery · Micro-Bounties"]
  TRUST["Suite 4: Multi-Tenant Trust & Public Passport (/passport/[handle])\nZero-Login QR Skill Passport · W3C VC v2.0 Export & Verifier\nPostgreSQL RLS (37 Tables) · SHA-256 Append-Only Audit Chain"]

  CMD --> CAMPUS & ADMIN & INDUSTRY & TRUST
  CAMPUS -->|"Verified Skill Evidence & Appeals"| ADMIN
  INDUSTRY <-->|"Campus Micro-Bounties, Drives & Reason-Coded Matching"| CAMPUS
  ADMIN -->|"Approved Rules, Slots & NAAC Exports"| TRUST
  INDUSTRY -->|"Approved Workflows & Bounty Verifications"| TRUST
```

### Key Differentiators & Domain Invariants
1. **Evidence-Gated Skill Graph (`claimed → observed → evidence_linked → verified → expired`)**: No skill can transition to `verified` without at least one active, non-expired evidence artifact (GitHub repo, passed Code Defense, Campus Micro-Bounty, graded academic lab, CAD/FEA portfolio, or QR workshop check-in). Full first-class support for **non-CS disciplines** (Mechanical CAD/FEA, ECE Verilog/ROS2, Biotech HPLC QA, Business Supply Chain).
2. **Authorship Verification Without Unreliable AI-Code Detectors**: Zero "AI-generated percentage" heuristics. Authorship is verified through **AI Code Defense** (3 repo-specific architectural/debugging questions), commit coherence, live sandboxed coding tests, and mentor/industry attestations.
3. **"AI Helps, Human Decides" Oversight Gate**: All 4 autonomous campus agents (*JD Demand Profiler*, *Placement Risk Forecaster*, *Clash-Free Scheduler*, *Campus Ops Optimizer*) and sensitive workflow actions emit proposals in `pending_human_review` / `awaiting_human_approval`, requiring explicit human approval or override with a logged reason note.
4. **Proactive Four-Fifths (`0.80`) Fairness Simulation**: Evaluates simulated placement eligibility across gender, category, and branch against the `0.80` adverse-impact threshold (NYC Local Law 144 / EU AI Act alignment) *before* publishing versioned rules.
5. **Closed-Loop Campus Micro-Bounties**: Turns real industry partner operational bottlenecks into paid, rubric-graded campus engineering sprints; winning submissions automatically verify student skills and fast-track candidates into placement drives.
6. **Multi-Tenant Isolation + DPDP 2023 + SHA-256 Tamper-Evident Audit Chain**: Enforces tenant isolation across 2 seeded colleges and 4 partner orgs, granular student consent controls, and a DB trigger (`trg_audit_log_no_update`) blocking `UPDATE`/`DELETE` on `audit_log`.

---

## 6. Approach and Logic

Every core business rule lives in deterministic, framework-independent TypeScript modules under `src/lib/engines/` (unit-tested with Vitest) and is exposed via Zod-validated Next.js Route Handlers (`src/app/api/`) with safe malformed-JSON parsing (`src/lib/http/parse-json.ts`).

### Core Algorithmic Pipelines

| Pipeline / Engine | File | Exact Logic & Underlying Rules |
|---|---|---|
| **Evidence-Gated Skill State Machine & W3C VC** | `src/lib/engines/skill-graph.ts` | Validates state transitions (`ALLOWED_TRANSITIONS`), throws an `Evidence-Gating Violation` if `verified` is attempted without non-expired verified evidence, auto-expires stale skills (`365d` window), maps skills to ESCO/O\*NET/NSQF, and signs/verifies W3C Verifiable Credential v2.0 JSON (`buildW3CVerifiableCredential`, `verifyCredentialPayload`) + artifact hashes. |
| **Versioned Eligibility & Appeals** | `src/lib/engines/eligibility.ts` | Evaluates declarative predicates (`cgpa >=`, `backlogs <=`, `branch in`, `verifiedSkill`) against a pinned `ruleVersionId`, returning deterministic reason codes (`PASS_*` / `FAIL_*`) and an immutable student input snapshot so failed criteria can be appealed transparently. |
| **Digital Twin Fairness Simulator** | `src/lib/engines/fairness-simulator.ts` | Compares a baseline policy (`CGPA >= 7.5`, `backlogs <= 0`, verified skill) against admin-tuned cutoffs + simulated 2-week skill bootcamp uplift (`0–100%`). Computes per-group selection rates and `impactRatioVsHighest` across `gender`, `category`, and `branch`; flags adverse impact whenever any group (`n >= 2`) falls below `0.80`. |
| **Explainable Talent Matcher** | `src/lib/engines/matcher.ts` | Weighted transparent scoring (`0–100`): `60` pts split across required verified skills (`0.55x` partial credit for `evidence_linked`), `+8` pts per Code-Defended skill, up to `+20` pts for CGPA meeting threshold, and `+15` pts for verified Campus Micro-Bounty wins. Emits confidence tier (`high`/`medium`/`low`), `reasonCodes`, plain-language `factors`, and clickable `evidenceLinks`. |
| **Visual Workflow DAG Executor** | `src/lib/engines/workflow-engine.ts` | Runs Kahn's topological sort over React Flow nodes/edges (rejecting cyclic graphs), evaluates `condition` predicates (`>=`, `<=`, `>`, `<`, `==`), propagates active branches, and marks actions with `requiresApproval: true` as `awaiting_human_approval` with per-node execution traces. |
| **Partner Inventory & Anomaly Forecaster** | `src/lib/engines/inventory-forecast.ts` | Computes `daysToStockout = currentStock / max(0.1, dailyBurnRate)` and `leadTimeAnomalyDays = leadTimeDays - expectedLeadTimeDays` (anomaly if `>= 3d`). Classifies `critical` / `warning` / `healthy`, calculates `recommendedOrderQty` for `leadTimeDays + 14` days of cover, estimates INR PO cost, and recommends launching Campus Micro-Bounties. |
| **Clash-Free Unified Scheduler** | `src/lib/engines/scheduler.ts` | Merges placement drives, campus events, and confirmed room bookings onto one venue timeline; rejects inverted timestamps (`endTime <= startTime`); detects interval overlaps (`aStart < bEnd && bStart < aEnd`) and searches 2-hour increments across a 48-hour window to recommend conflict-free slots. |
| **SHA-256 Hash-Chained Audit Log** | `src/lib/engines/audit-chain.ts` | Canonicalizes JSON keys recursively (`canonicalizeJson`) and hashes `SHA-256(prevHash + ":" + canonicalPayload)` starting from `GENESIS_HASH` (`64` zeros). `verifyAuditChain` detects any modified payload or broken link and reports the exact `brokenAtSeq`. |
| **Career Roadmaps DAG** | `src/lib/engines/roadmaps.ts` | 5 curated tracks (`backend`, `full-stack`, `ai-data`, `devops`, `mechanical-cad`) with DFS acyclicity verification; auto-marks roadmap nodes `verified` when the student's linked `skillId` reaches `verified` in the Skill DNA vault. |
| **AI + Deterministic Fallback Layer** | `src/lib/integrations/gemini.ts` | Uses `@google/genai` (`gemini-3.5-flash-lite`) with strict `zod` JSON schema validation for Code Defense question generation/grading, Study Copilot flashcards/viva, and Mock Interview evaluation. Automatically degrades to deterministic domain rubrics if `GEMINI_API_KEY` is missing, invalid, or rate-limited. |

### End-to-End Verification & Governance Flow

```mermaid
sequenceDiagram
  participant S as Student
  participant API as Zod-Validated Next.js API
  participant ENG as Pure Domain Engines
  participant AI as Gemini 3.5 Flash Lite / Fallback
  participant H as Campus Admin / Partner Reviewer
  participant AUD as SHA-256 Audit Chain + RLS

  S->>API: Sync GitHub repo or upload Non-CS lab/CAD proof
  API->>ENG: Transition skill (claimed -> evidence_linked)
  S->>API: Start AI Code Defense (3 repo-specific questions)
  API->>AI: Generate & grade architectural defense answers
  AI-->>API: Score >= 70 (Passed)
  API->>ENG: Verify active evidence -> Transition skill to VERIFIED (365d)
  ENG->>AUD: Append SHA-256 hash-chained audit record
  H->>API: Run Fairness Simulator / Campus AI Agent / Workflow DAG
  API->>H: Emit pending_human_review proposal
  H->>API: Approve or Override with reason note
  API->>AUD: Persist decision & expose verified skill on /passport/[handle]
```

---

## 7. Technology Stack

| Layer | Technologies Used | Why It Was Chosen |
|---|---|---|
| **Frontend & UI** | Next.js `15.3.2` (App Router), React `19.1.0`, TypeScript `5.8.3` (`strict: true`), Tailwind CSS v4, `@radix-ui/*` (`shadcn/ui`), `lucide-react`, `framer-motion`, `cmdk` (`Ctrl+K`) | Unified Server/Client rendering, strict type safety across UI and domain engines, accessible primitives (keyboard skip links, `aria-current`, `:focus-visible`), semantic CSS token theming (`src/styles/tokens.css`), and instant global keyboard navigation. |
| **Interactive Canvases & Data Views** | `@xyflow/react` (React Flow), `@monaco-editor/react`, `@tanstack/react-table`, `recharts`, `qrcode.react`, `xlsx` (SheetJS) | Proven open-source visual editors for Skill DNA graphs, Career Roadmaps, Workflow DAGs, in-browser coding assessments, fairness curves, enterprise tables, QR passports, and NAAC/NIRF Excel workbooks. |
| **Backend & Security** | Next.js App Router Route Handlers (40 endpoints in `src/app/api/`), `zod`, safe JSON body parser (`src/lib/http/parse-json.ts`), sliding-window rate limiter (`src/lib/security/rate-limit.ts`), global security headers (`src/middleware.ts`), `error.tsx` & `not-found.tsx` boundaries | Co-located full-stack TypeScript API where every mutating endpoint safely rejects malformed JSON and invalid payloads with structured HTTP `400` responses, paired with strict CSP/security headers. |
| **Database & Multi-Tenant Auth** | Supabase (`@supabase/supabase-js`, `@supabase/ssr`), PostgreSQL (37 tables, Row-Level Security via `current_user_tenant_ids()`, append-only `audit_log` trigger), Hybrid Auth + 1-Click Demo Persona Switcher | Production-grade multi-tenant data isolation enforced at the PostgreSQL layer, paired with an automatic in-memory runtime store so evaluators can test every workflow immediately even without provisioning external credentials. |
| **AI & External Connectors** | `@google/genai` (`gemini-3.5-flash-lite`) + deterministic fallback engine, GitHub REST API v3 (`src/lib/integrations/github.ts`), isolated Browser Web Worker JS test runner (`src/lib/integrations/code-runner.ts`), Resend API + simulated outreach tracker (`src/lib/integrations/outreach.ts`) | Real live integrations when keys are configured, with zero-crash deterministic fallbacks and an infinite-loop-guarded browser sandbox (`2500ms` timeout) for safe code execution. |
| **Testing & DevOps** | Vitest `3.1.4`, `@testing-library/react`, `jsdom`, ESLint `9` (`eslint-config-next`), Vercel | Fast unit, API route integration, invalid-input, and React UI/accessibility test suite across 14 test suites (`41` tests passing) and live production deployment on Vercel. |

---

## 8. How It Works

### Core User Journeys (25 UI Routes · 40 API Endpoints)

1. **Instant Exploration via Landing & Command Palette (`/`, `Ctrl+K`)**
   - Visitors land on [https://orbitbridge-ten.vercel.app](https://orbitbridge-ten.vercel.app) and can sign in via Supabase Auth (`/login`, `/signup`) or switch instantaneously across **6 seeded multi-tenant personas** (2 Students, 2 College Admins from isolated institutions, 2 Industry Partners) with zero setup friction.
   - Press `Ctrl+K` anywhere to jump to any suite, tool, or persona.
2. **Student & Academic OS (`/student/*`)**
   - **Skill DNA & Vault (`/student/skills`)**: Inspect interactive React Flow skill prerequisites, ingest a public GitHub profile (`POST /api/github/ingest`), or submit non-CS lab/CAD/biotech proofs (`POST /api/skills/evidence`).
   - **AI Code Defense (`/student/defense`)**: Answer 3 repository-contextual architecture/debugging questions (`POST /api/defense/start`, `POST /api/defense/evaluate`); scoring `>= 70` marks the skill `verified` and `defended`.
   - **Career Roadmaps (`/student/roadmaps`)**: Track progress across 5 DAG roadmaps (Backend, Full-Stack, AI/Data, DevOps, Mechanical/CAD) with automatic node verification synced from the Skill Vault.
   - **3-Round AI Mock Drive (`/student/mock-drive`)**: Practice aptitude, live JavaScript machine coding in **Monaco Editor** executed inside an isolated **Web Worker** with `2.5s` infinite-loop protection, and AI technical interview Q&A.
   - **Daily Campus Utilities (`/student/academics`, `/student/campus`, `/student/bounties`, `/student/drives`, `/student/resume`, `/student/privacy`)**: Generate flashcards/viva prompts via Study Copilot, book clash-free campus rooms, check in to QR events, submit to Campus Micro-Bounties, inspect drive eligibility & file formal appeals, export dynamic resumes, and toggle DPDP 2023 privacy consents.
3. **Campus & T&P Command Center (`/admin/*`)**
   - **Dashboard & Recruiter CRM (`/admin`)**: Track branch placement targets, recruiter pipeline notes, and send outreach campaigns (`POST /api/outreach`).
   - **What-If Fairness Simulator (`/admin/simulator`)**: Adjust CGPA, max backlogs, required verified skill, and 2-week bootcamp uplift; view live Recharts curves and Four-Fifths (`0.80`) adverse-impact alerts before publishing versioned rules (`POST /api/drives/rules`).
   - **Agent Control Room (`/admin/agents`)**: Trigger the 4 autonomous campus agents (`POST /api/agents/run`) and explicitly Approve or Override each `pending_human_review` proposal with a reason note (`POST /api/agents/review`).
   - **Campus Ops & Governance (`/admin/campus-ops`, `/admin/governance`)**: Manage master schedules/helpdesk SLAs, run live **RLS Cross-Tenant Isolation + SHA-256 Audit Chain Tamper Checks** (`GET/POST /api/governance/audit-check`), and download multi-sheet **NAAC/NIRF `.xlsx` workbooks** (`GET /api/governance/export-naac`).
4. **Campus Industry-Partner Portal (`/industry/*`)**
   - **Partner Bottlenecks & Analytics (`/industry`)**: Monitor partner SKU burn rates, days-to-stockout, and supplier lead-time anomalies (`GET/POST /api/industry/inventory`); convert bottlenecks into Campus Micro-Bounties in 1 click.
   - **Visual Workflow Studio (`/industry/workflows`)**: Edit and execute **Trigger → Condition → Action** DAGs in React Flow (`POST /api/industry/workflows/run`) with human-approval queues for high-impact actions or candidate fast-tracking.
   - **Hiring Playbook, Micro-Bounties & Verified Talent (`/industry/playbook`, `/industry/bounties`, `/industry/talent`)**: Maintain tenant-isolated hiring tactics & private hirer notes, review campus bounty submissions, and search verified cross-campus talent with structured reason codes and clickable proof links.
5. **Zero-Login Public Verified Skill Passport (`/passport/[handle]`)**
   - Publicly accessible credential pages ([`/passport/aarav-sharma`](https://orbitbridge-ten.vercel.app/passport/aarav-sharma), [`/passport/meera-nair`](https://orbitbridge-ten.vercel.app/passport/meera-nair)) displaying QR code, verified/code-defended skills mapped to ESCO/O\*NET/NSQF, W3C Verifiable Credential v2.0 JSON download, and an interactive credential/artifact-hash verifier.

---

## 9. Deployment Instructions (Running Locally)

### Prerequisites
- **Node.js**: `>= 20.x` (tested with Node 22 types)
- **npm**: `>= 10.x`
- *(Optional)* **Supabase Project** (PostgreSQL 15+/17) for persistent multi-tenant DB & Auth
- *(Optional)* **Google Gemini API Key**, **GitHub Personal Access Token**, **Resend API Key**

### Step 1: Clone & Install Dependencies
```bash
git clone https://github.com/NotNirav/OrbitBridge.git
cd OrbitBridge
npm install
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
*(On Windows PowerShell: `Copy-Item .env.example .env.local`)*

| Variable | Required? | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Optional* | Supabase project URL (`Project Settings → API`). |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional* | Supabase public anon key (respects PostgreSQL RLS). |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional* | Used exclusively for admin health checks and non-blocking audit mirroring (`src/lib/supabase/admin.ts`). |
| `GEMINI_API_KEY` | Optional | Enables live `gemini-3.5-flash-lite` inference. Deterministic domain fallback runs automatically when omitted. |
| `GITHUB_TOKEN` | Optional | Raises GitHub REST API rate limit from `60` to `5,000` req/hr for live repo ingestion. |
| `RESEND_API_KEY` | Optional | Enables live recruiter email dispatch; simulated outreach tracker runs when omitted. |
| `NEXT_PUBLIC_APP_URL` | Optional | Base URL (default `http://localhost:3000`). |

*\*Zero-config local mode: If Supabase keys remain placeholders, OrbitBridge boots cleanly using its built-in tenant-scoped runtime store (`src/lib/data/store.ts`) seeded with 2 colleges, 4 partner orgs, and 6 switchable demo personas.*

### Step 3: Provision Supabase Database (Optional — Live PostgreSQL Mode)
Run these SQL files **in exact order** inside the Supabase SQL Editor:
1. `supabase/migrations/001_initial_schema.sql` — Creates core multi-tenant tables, RLS helper `current_user_tenant_ids()`, RLS policies, and `trg_audit_log_no_update` append-only trigger.
2. `supabase/migrations/002_playbooks_roadmaps.sql` — Creates Career Roadmaps, Industry Playbooks, private Hirer Notes, and Campus CRM tables with strict RLS policies.
3. `supabase/migrations/003_schema_grants.sql` — Configures standard PostgREST schema grants while keeping RLS enforced.
4. `supabase/seed.sql` — Seeds 2 colleges, 4 partner orgs, 14-skill ESCO/O\*NET/NSQF taxonomy, campus resources, and sample inventory.

### Step 4: Run Development Server & Verification Checks
```bash
# Start local development server at http://localhost:3000
npm run dev

# Run full verification suite (TypeScript, ESLint, 14 Vitest suites / 41 tests, production build)
npx tsc --noEmit
npm run lint
npm run test
npm run build
```

### Step 5: Deploy to Vercel
1. Import `NotNirav/OrbitBridge` (`main` branch) in Vercel.
2. Add environment variables from `.env.example` under **Project Settings → Environment Variables**.
3. Deploy — Next.js App Router serves all 25 UI routes, 40 API Route Handlers, and `/passport/[handle]` automatically.

---

## 10. Assumptions and Limitations

- **Runtime State Persistence**: When `NEXT_PUBLIC_SUPABASE_URL` / keys are not configured, mutations persist in a process-level in-memory store (`globalThis.__orbitBridgeStore` in `src/lib/data/store.ts`), which resets on server restart or serverless cold start. Full multi-tenant PostgreSQL persistence and RLS enforcement require running the 3 SQL migrations in `supabase/migrations/`.
- **Cryptographic Proof Scope**: The `audit_log` chain uses standard Node.js `crypto` SHA-256 hashing over canonicalized JSON (`src/lib/engines/audit-chain.ts`). The W3C Verifiable Credential JSON export (`src/lib/engines/skill-graph.ts`) currently signs `proof.jwsDigest` with a deterministic isomorphic 64-bit FNV-1a digest for browser/server portability rather than hardware-backed asymmetric Ed25519 KMS keys; production issuance would swap `computeIsomorphicDigest` for an HSM/KMS-backed Ed25519 signer.
- **In-Browser Code Sandbox**: The Mock Drive machine-test runner (`src/lib/integrations/code-runner.ts`) executes JavaScript inside an isolated browser Web Worker with a `2500ms` timeout guard. Multi-language server-side execution (e.g., Python/C++/Verilog containers) is out of scope for the current client-worker runner.
- **Rate Limiting**: API rate limiting (`src/lib/security/rate-limit.ts`) uses an in-memory sliding window map, which is effective per single Node instance; multi-region serverless deployments should back it with Redis/Upstash.
- **External API Fallbacks**: If `GITHUB_TOKEN`, `GEMINI_API_KEY`, or `RESEND_API_KEY` are absent or rate-limited, OrbitBridge intentionally falls back to deterministic local rubrics, cached sample repo metadata, and a simulated email reply tracker so evaluations never fail due to third-party quotas.
- **Single-Region Regulatory Framing**: Privacy controls and accreditation templates are tailored to India's **DPDP Act 2023 + Rules 2025** and **NAAC/NIRF**, with fairness aligned to the **Four-Fifths (`0.80`)** rule (NYC Local Law 144 / EU AI Act).

---

## 11. Live Application Link

- **Live Deployed Application**: [https://orbitbridge-ten.vercel.app](https://orbitbridge-ten.vercel.app)
- **Demo Video Walkthrough**: [https://youtu.be/lPfHONSBOKc](https://youtu.be/lPfHONSBOKc)
- **Public Sample Passports (No Login Required)**:
  - [https://orbitbridge-ten.vercel.app/passport/aarav-sharma](https://orbitbridge-ten.vercel.app/passport/aarav-sharma) *(CS Student · Verified & Code-Defended Skills)*
  - [https://orbitbridge-ten.vercel.app/passport/meera-nair](https://orbitbridge-ten.vercel.app/passport/meera-nair) *(Non-CS Mechanical/CAD Student · Lab & Portfolio Proof)*
- **Instant Judge Access (No Password Required)**: Open [https://orbitbridge-ten.vercel.app](https://orbitbridge-ten.vercel.app) and use the **1-Click Demo Persona Switcher** on the homepage or top bar (`Ctrl+K`) to switch between:
  1. `Aarav Sharma` — Student (CS, Apex Institute of Technology)
  2. `Meera Nair` — Student (Mechanical/CAD Non-CS, Apex Institute of Technology)
  3. `Dr. Kavita Rao` — Campus & T&P Admin (Apex Institute of Technology — Tenant A)
  4. `Prof. Vikram Menon` — Campus & T&P Admin (Horizon University — Isolated Tenant B)
  5. `Rohan Mehta` — Campus Industry Partner & Recruiter (Nexus Cloud Systems)
  6. `Ananya Iyer` — Campus Industry Partner & Recruiter (AeroForge Manufacturing)

---

## 12. Screenshots, Sample Inputs/Outputs & Testing Evidence

### Application Screenshots

| Landing Showcase & 1-Click Persona Switcher | Student Skill DNA Graph (`/student/skills`) |
|---|---|
| ![OrbitBridge Landing Hero](./pitch-deck/screenshots/01-hero.png) | ![Interactive Skill DNA Graph](./pitch-deck/screenshots/02-skill-dna.png) |

| Campus Digital Twin Fairness Simulator (`/admin/simulator`) | Partner Bottlenecks & Micro-Bounties (`/industry`) |
|---|---|
| ![Four-Fifths Fairness Simulator](./pitch-deck/screenshots/03-fairness-simulator.png) | ![Industry Partner Ops & Micro-Bounties](./pitch-deck/screenshots/04-industry-ops.png) |

| Zero-Login Public QR Skill Passport (`/passport/aarav-sharma`) |
|---|
| ![Public Verified Skill Passport](./pitch-deck/screenshots/05-public-passport.png) |

### Sample API Inputs & Outputs

#### 1. What-If Four-Fifths Fairness Simulation (`POST /api/simulator/run`)
**Request:**
```json
{
  "minCgpa": 7.0,
  "maxBacklogs": 0,
  "requireVerifiedSkill": true,
  "requiredSkillId": "sk-ts",
  "simulateTwoWeekBootcampLiftPct": 50
}
```
**Response (`200 OK`):**
```json
{
  "ok": true,
  "result": {
    "baselineEligibleCount": 3,
    "simulatedEligibleCount": 5,
    "deltaEligibleCount": 2,
    "fourFifthsThreshold": 0.8,
    "hasAdverseImpactWarning": false,
    "fairnessAlerts": []
  }
}
```

#### 2. Live Governance Integrity & Cross-Tenant RLS Audit (`GET /api/governance/audit-check`)
**Response (`200 OK`):**
```json
{
  "ok": true,
  "hashChain": {
    "valid": true,
    "totalEntries": 8,
    "brokenAtSeq": null,
    "reason": "All 8 audit log entries verified intact."
  },
  "rlsIsolation": {
    "passed": true,
    "crossTenantLeaks": 0,
    "checkedTenants": ["tenant-apex", "tenant-horizon"]
  }
}
```

#### 3. Graceful Invalid / Malformed Input Handling (`POST /api/simulator/run`)
**Malformed JSON Request:** `{bad-json`
**Response (`400 Bad Request`):**
```json
{
  "error": "Malformed JSON in request body."
}
```
**Out-of-Range Input Request:** `{ "minCgpa": 14, "maxBacklogs": -1, "requireVerifiedSkill": true, "requiredSkillId": "sk-ts", "simulateTwoWeekBootcampLiftPct": 200 }`
**Response (`400 Bad Request`):**
```json
{
  "error": "Invalid simulation parameters"
}
```

### Automated Testing & Build Verification Evidence

```text
> npx tsc --noEmit          # Exit 0 — zero TypeScript errors (strict mode)
> npm run lint              # Exit 0 — ✔ No ESLint warnings or errors
> npm run test              # Exit 0 — 14 Test Files passed | 41 Tests passed (~3.5s)
  ✓ tests/skill-graph.test.ts (5 tests)        — evidence gating, expiry, W3C VC tamper detection
  ✓ tests/eligibility.test.ts (2 tests)        — versioned predicates & failure reason codes
  ✓ tests/fairness-simulator.test.ts (2 tests) — Four-Fifths (0.80) alerts & bootcamp uplift
  ✓ tests/workflow-engine.test.ts (3 tests)    — DAG topo-sort, cycle rejection, approval gates
  ✓ tests/scheduler.test.ts (2 tests)          — venue overlap detection & 48h slot suggestions
  ✓ tests/roadmaps.test.ts (2 tests)           — 5 career tracks acyclicity & vault sync
  ✓ tests/rls-isolation.test.ts (2 tests)      — zero cross-tenant leakage (Apex vs Horizon)
  ✓ tests/matcher.test.ts (1 test)             — explainable reason-coded candidate ranking
  ✓ tests/inventory-forecast.test.ts (1 test)  — stockout runway & lead-time anomaly detection
  ✓ tests/audit-chain.test.ts (1 test)         — SHA-256 hash chaining & tamper detection
  ✓ tests/accreditation-export.test.ts (1 test)— NAAC/NIRF metrics & multi-sheet .xlsx buffer
  ✓ tests/input-validation.test.ts (8 tests)   — malformed JSON (400), rate limits & edge inputs
  ✓ tests/api-routes.test.ts (6 tests)         — live Next.js API route workflows, 400/404 & tamper guards
  ✓ tests/ui-accessibility.test.tsx (5 tests)  — React Testing Library UI primitives & a11y landmarks
> npm run build             # Exit 0 — Next.js 15 production build verified
```
