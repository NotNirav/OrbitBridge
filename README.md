# OrbitBridge

**Unified Smart Campus & Industry Operations Platform**

OrbitBridge is a multi-tenant web application built with Next.js, TypeScript, and Supabase PostgreSQL that connects student skill development, campus & placement administration, and industry operations under one auditable platform.

[![Live App](https://img.shields.io/badge/Live_App-orbitbridge--ten.vercel.app-047857)](https://orbitbridge-ten.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15.3-black)](#tech-stack)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8_Strict-3178C6)](#tech-stack)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_RLS-3ECF8E)](#tech-stack)
[![Tests](https://img.shields.io/badge/Vitest-14_Suites_%7C_41_Tests-6E9F18)](#testing--verification)
[![License](https://img.shields.io/badge/License-Apache_2.0-blue)](./LICENSE)

**Quick Links:** [Live Application](https://orbitbridge-ten.vercel.app) · [Sample CS Passport](https://orbitbridge-ten.vercel.app/passport/aarav-sharma) · [Sample Non-CS Passport](https://orbitbridge-ten.vercel.app/passport/meera-nair) · [Technical Architecture](./docs/architecture.md)

---

## What OrbitBridge Does

OrbitBridge brings four interconnected workspaces into a single multi-tenant codebase:

### 1. Student & Academic OS (`/student`)
- **Evidence-Gated Skill DNA (`/student/skills`)**: Interactive React Flow skill graph enforcing a strict `claimed → observed → evidence_linked → verified → expired` lifecycle. Supports live GitHub repository ingestion as well as non-CS evidence (CAD/FEA designs, wet-lab reports, business case studies, certifications).
- **AI Code Defense (`/student/defense`)**: Verifies authorship through repository-contextual architectural and debugging questions rather than unreliable AI-code detector percentages.
- **Career Roadmaps (`/student/roadmaps`)**: Five open DAG tracks (Backend, Full-Stack, AI/Data, DevOps, Mechanical/CAD) whose nodes automatically sync with verified skills in the student's vault.
- **3-Stage AI Mock Drive (`/student/mock-drive`)**: Aptitude assessment, an in-browser Monaco Editor coding test executed in an isolated Web Worker (`2.5s` timeout guard), and an AI technical interview.
- **Daily Campus Utilities**: Study Copilot (`/student/academics`), clash-free room bookings, QR event check-ins & helpdesk (`/student/campus`), industry micro-bounties (`/student/bounties`), placement drive eligibility & appeals (`/student/drives`), dynamic resumes (`/student/resume`), and granular DPDP Act 2023 consent controls (`/student/privacy`).

### 2. Campus & T&P Command Center (`/admin`)
- **Executive Dashboard & Recruiter CRM (`/admin`)**: Branch-level placement readiness, verified skill coverage heatmaps, recruiter pipeline tracking, and outreach campaigns.
- **What-If Fairness Simulator (`/admin/simulator`)**: Simulates CGPA cutoffs, backlog limits, required skills, and 2-week bootcamp uplift before publishing eligibility rules, flagging disparities below the **Four-Fifths (`0.80`)** adverse-impact benchmark across gender, category, and branch.
- **Human-in-the-Loop Agent Control Room (`/admin/agents`)**: Runs campus analysis agents (JD Demand Profiler, Placement Risk Forecaster, Clash-Free Scheduler, Campus Ops Optimizer) whose proposals remain in `pending_human_review` until an administrator explicitly approves or overrides them with a logged reason.
- **Campus Ops & Governance (`/admin/campus-ops`, `/admin/governance`)**: Unified conflict-checked master calendar, helpdesk SLA queue, live cross-tenant RLS & SHA-256 audit-chain integrity verification, and one-click multi-sheet **NAAC/NIRF `.xlsx`** exports.

### 3. Industry Operations & Hiring Portal (`/industry`)
- **Operations & Inventory Analytics (`/industry`)**: Forecasts SKU days-to-stockout and supplier lead-time anomalies, and converts operational bottlenecks into scoped campus micro-bounties.
- **Visual Workflow Studio (`/industry/workflows`)**: React Flow **Trigger → Condition → Action** DAG editor and runner with cycle detection and human-approval gates for high-impact actions.
- **Hiring Playbook, Micro-Bounties & Verified Talent (`/industry/playbook`, `/industry/bounties`, `/industry/talent`)**: Tenant-isolated hiring notes, bounty submission reviews, and explainable candidate matching backed by reason codes and clickable proof links.

### 4. Public Verified Skill Passport (`/passport/[handle]`)
- Zero-login public credential profile with a scannable QR code, ESCO/O\*NET/NSQF taxonomy mapping, W3C Verifiable Credential v2.0 JSON export, and an interactive tamper-check verifier.

---

## Screenshots

| Landing Page & Workspace Switcher | Student Skill DNA Graph (`/student/skills`) |
|---|---|
| ![OrbitBridge Landing](./docs/screenshots/01-hero.png) | ![Interactive Skill DNA Graph](./docs/screenshots/02-skill-dna.png) |

| Fairness Simulator (`/admin/simulator`) | Industry Ops & Micro-Bounties (`/industry`) |
|---|---|
| ![Four-Fifths Fairness Simulator](./docs/screenshots/03-fairness-simulator.png) | ![Industry Ops & Micro-Bounties](./docs/screenshots/04-industry-ops.png) |

| Public Verified Skill Passport (`/passport/aarav-sharma`) |
|---|
| ![Public Verified Skill Passport](./docs/screenshots/05-public-passport.png) |

---

## Try the Live Demo

Visit [https://orbitbridge-ten.vercel.app](https://orbitbridge-ten.vercel.app) and either sign up with Supabase Auth (`/signup`) or switch directly between pre-seeded accounts from the homepage or `Ctrl+K` command palette:

| Role | Persona | Organization | Workspace |
|---|---|---|---|
| Student (CS) | Aarav Sharma | Apex Institute of Technology | `/student` |
| Student (Mechanical / Non-CS) | Meera Nair | Apex Institute of Technology | `/student` |
| Campus & T&P Admin | Dr. Kavita Rao | Apex Institute of Technology | `/admin` |
| Campus & T&P Admin | Prof. Vikram Menon | Horizon University *(isolated tenant)* | `/admin` |
| Industry Partner | Rohan Mehta | Nexus Cloud Systems | `/industry` |
| Industry Partner | Ananya Iyer | AeroForge Manufacturing | `/industry` |

---

## Tech Stack

- **Framework & UI**: Next.js 15 (App Router), React 19, TypeScript 5.8 (`strict`), Tailwind CSS v4, Radix UI, Lucide icons, Framer Motion, `cmdk` (`Ctrl+K`)
- **Interactive Modules**: `@xyflow/react` (React Flow), `@monaco-editor/react`, `@tanstack/react-table`, `recharts`, `qrcode.react`, `xlsx` (SheetJS)
- **Backend & Validation**: Next.js Route Handlers (40 endpoints), `zod`, sliding-window rate limiting, strict CSP & security headers (`src/middleware.ts`)
- **Database & Auth**: Supabase PostgreSQL (37 tables, Row-Level Security, append-only `audit_log` trigger) + automatic in-memory fallback store for zero-config local runs
- **AI & External Services**: `@google/genai` (`gemini-3.5-flash-lite`) with deterministic fallbacks, GitHub REST API v3, browser Web Worker JS runner, Resend API (with local simulation fallback)
- **Testing**: Vitest 3, React Testing Library, jsdom, ESLint 9

---

## Project Structure

```text
├── docs/
│   ├── architecture.md       # System topology, domain engines, DB schema, and route map
│   └── screenshots/          # Application screenshots
├── public/
│   ├── images/               # Static image assets
│   └── robots.txt
├── src/
│   ├── app/
│   │   ├── (auth)/           # /login and /signup
│   │   ├── student/          # Student & Academic OS (11 pages)
│   │   ├── admin/            # Campus & T&P Command Center (5 pages)
│   │   ├── industry/         # Industry Operations & Hiring Portal (5 pages)
│   │   ├── passport/[handle] # Public QR Skill Passport & VC verifier
│   │   └── api/              # 40 Zod-validated Next.js Route Handlers
│   ├── components/           # Shared layout, landing sections, dashboard widgets, UI primitives
│   ├── config/brand.ts       # Centralized brand & metadata constants
│   ├── lib/
│   │   ├── auth/             # Hybrid Supabase + demo persona session resolver
│   │   ├── data/             # Tenant-scoped store & modular seed datasets
│   │   ├── engines/          # 11 pure TypeScript domain engines (framework-independent)
│   │   ├── http/             # Safe JSON body parsing helpers
│   │   ├── integrations/     # Gemini + fallback, GitHub, Web Worker runner, Resend outreach
│   │   ├── security/         # Sliding-window rate limiter
│   │   └── supabase/         # Browser, server, and admin Supabase clients
│   ├── styles/tokens.css     # Semantic CSS design tokens
│   └── middleware.ts         # CSP and HTTP security headers
├── supabase/
│   ├── migrations/           # Ordered PostgreSQL schema, RLS policies, triggers, and grants
│   └── seed.sql              # Multi-tenant sample seed data
└── tests/                    # 14 Vitest unit, API integration, and UI/a11y test suites
```

For full technical documentation of every engine, table, and API route, see [`docs/architecture.md`](./docs/architecture.md).

---

## Getting Started

### Prerequisites
- Node.js `>= 20.x`
- npm `>= 10.x`
- *(Optional)* A Supabase project for persistent PostgreSQL storage & auth
- *(Optional)* API keys for Gemini, GitHub, or Resend

### 1. Clone and Install
```bash
git clone https://github.com/NotNirav/OrbitBridge.git
cd OrbitBridge
npm install
```

### 2. Configure Environment Variables
```bash
cp .env.example .env.local
```
*(Windows PowerShell: `Copy-Item .env.example .env.local`)*

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Optional* | Supabase project URL (`Project Settings → API`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Optional* | Supabase public anon key (enforces PostgreSQL RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Optional* | Used for server-side health checks and non-blocking audit mirroring |
| `GEMINI_API_KEY` | Optional | Enables live `gemini-3.5-flash-lite` responses; deterministic fallbacks run when omitted |
| `GITHUB_TOKEN` | Optional | Raises GitHub REST API rate limit from `60` to `5,000` req/hr |
| `RESEND_API_KEY` | Optional | Sends live recruiter outreach emails; simulated tracker runs when omitted |
| `NEXT_PUBLIC_APP_URL` | Optional | Base URL (defaults to `http://localhost:3000`) |

*\*Zero-config local mode: When Supabase credentials are omitted or left as placeholders, OrbitBridge runs using its built-in tenant-scoped in-memory store (`src/lib/data/store.ts`) with pre-seeded colleges, partner organizations, and switchable demo personas.*

### 3. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### 4. Set Up Supabase PostgreSQL (Optional)
Run the SQL scripts in order inside the Supabase SQL Editor:
1. `supabase/migrations/001_initial_schema.sql` — Core tables, `current_user_tenant_ids()` RLS policies, and `trg_audit_log_no_update` append-only trigger
2. `supabase/migrations/002_playbooks_roadmaps.sql` — Career roadmaps, industry playbooks, private hirer notes, and campus CRM tables
3. `supabase/migrations/003_schema_grants.sql` — Standard PostgREST schema grants preserving RLS
4. `supabase/seed.sql` — Sample multi-tenant institutions, organizations, skills, and inventory

### 5. Deploy to Vercel
1. Import the repository in Vercel.
2. Configure environment variables from `.env.example` under **Project Settings → Environment Variables**.
3. Deploy — Next.js App Router builds and serves all UI pages and API routes automatically.

---

## Testing & Verification

```bash
npx tsc --noEmit   # Strict TypeScript type checking
npm run lint       # ESLint check
npm run test       # Run all 14 Vitest suites (41 tests)
npm run build      # Next.js production build
```

Test suites cover:
- **Domain engines**: Skill graph evidence gating & W3C VC verification, versioned eligibility, Four-Fifths fairness simulation, explainable candidate matching, workflow DAG execution, inventory stockout forecasting, clash-free scheduling, SHA-256 audit hash chaining, NAAC/NIRF `.xlsx` export, career roadmaps, and cross-tenant RLS isolation.
- **API & security**: Malformed JSON (`400`) protection, sliding-window rate limiting, and live Next.js API Route Handler integration tests.
- **UI & accessibility**: React Testing Library + jsdom checks on core primitives and accessible error/404 boundaries.

---

## Notes & Current Limitations

- **In-Memory Fallback**: Without Supabase configured, runtime mutations live in process memory (`src/lib/data/store.ts`) and reset on server restart. Run the SQL migrations in `supabase/migrations/` for persistent PostgreSQL storage.
- **Credential Signing**: The W3C Verifiable Credential JSON export (`src/lib/engines/skill-graph.ts`) uses an isomorphic 64-bit FNV-1a digest for browser/server portability; production deployments should replace it with HSM/KMS-backed Ed25519 signing.
- **Code Sandbox**: The Mock Drive coding runner executes JavaScript in a browser Web Worker (`2500ms` timeout). Multi-language execution requires an external sandboxed container service.
- **Rate Limiter**: `src/lib/security/rate-limit.ts` uses an in-memory sliding window per Node process; distributed deployments should pair it with Redis/Upstash.

---

## License

Licensed under the [Apache License 2.0](./LICENSE).
