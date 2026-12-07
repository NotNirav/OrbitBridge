# AGENTS.md — OrbitBridge Engineering & Operations Handbook

> **Purpose**: Persistent ground-truth instructions for all AI agents working on **OrbitBridge** across sessions, compactions, and subagents. Read this file first before making any architectural, database, API, UI, or Git decision.

---

## 1. Project Identity & Mission

- **Product Name**: **OrbitBridge** (centralized in `src/config/brand.ts` — always import from there; never hardcode brand strings across components).
- **Hackathon Problem Statement**: *Campus & Industries | Build Smarter Ecosystems*.
- **Vision**: A unified, multi-tenant **Smart Campus + Industry Operations Ecosystem** that combines daily-use campus & business modules with evidence-verified talent intelligence, autonomous human-in-the-loop agents, and tamper-evident governance.
- **Evaluation Priorities**:
  - **High Impact**: Problem alignment, working functionality, innovation, real-world usability.
  - **Medium Impact**: Code quality, security, efficiency, and automated testing.
  - **Low Impact**: UI/UX, accessibility, and documentation.

---

## 2. Non-Negotiable Hackathon Compliance Rules (Disqualification Guards)

1. **SINGLE BRANCH ONLY (`main`)**:
   - NEVER create, checkout, or push feature branches to `origin`.
   - Always verify `git branch -a` shows **only `main`**.
2. **PUBLIC GITHUB REPOSITORY `< 10 MB`**:
   - Target tracked repo size **`< 3 MB`** with 100% of buildable source code committed.
   - NEVER commit `node_modules/`, `.next/`, `.env*`, videos, large raster images, datasets, or compiled binaries. Use SVG / `lucide-react` icons and external/DB storage for user uploads.
3. **GIT & GITHUB CONFIGURED BEFORE DEVELOPMENT**:
   - Before writing application code in Phase 1, verify `git remote -v` points to the public GitHub repo on branch `main`.
4. **NO SECRETS IN GIT OR LOGS**:
   - Never commit `.env`, `.env.local`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `GITHUB_TOKEN`, or `RESEND_API_KEY`. Maintain `.env.example` with placeholder keys only.
5. **MAX 2 SUBMISSION ATTEMPTS**:
   - Never treat a push as submission-ready until all verification checks in Section 8 pass cleanly.

---

## 3. Tech Stack & Approved Open-Source Building Blocks

Do **not** reinvent complex UI or visualization primitives from scratch. Use these approved packages:

- **Framework & Language**: Next.js (App Router), React, TypeScript (`strict: true`), Tailwind CSS v4.
- **Database & Auth**: Supabase (PostgreSQL + Auth + Row-Level Security).
- **AI & External Connectors**:
  - `@google/genai` (Gemini API) — **always paired with a deterministic fallback engine**.
  - GitHub REST API (live public repo/commit/file ingestion).
  - Sandboxed in-browser Web Worker JS/TS code test runner (plus optional Pyodide).
  - Resend API + built-in simulated outreach delivery & reply tracker.
- **UI, Canvases & Data Libraries**:
  - `shadcn/ui` + `@radix-ui/*` + `lucide-react` (components & accessible primitives)
  - `cmdk` (Global `Ctrl+K` Command Palette)
  - `@xyflow/react` (React Flow — Interactive Skill DNA Graph, Visual Workflow Automation Studio, Learning Path Canvas)
  - `@monaco-editor/react` (VS Code editor inside Mock Drive Machine Test & Industry Micro-Bounty Sandbox)
  - `@tanstack/react-table` (Enterprise data grids for cohorts, talent search, inventory/assets, audit logs)
  - `recharts` (Heatmaps, What-If Fairness curves, Business Ops & Inventory analytics, Placement forecasts)
  - `xlsx` (SheetJS for 1-click NAAC/NIRF & Ops Excel exports) + `qrcode.react` (QR Attendance & Public Skill Passport)
  - `zod` + `react-hook-form` (strict validation everywhere)
  - `vitest` + `@testing-library/react` (unit & integration test suite)

---

## 4. Architecture & Directory Conventions

```text
src/
  config/
    brand.ts                  # Single source of truth for OrbitBridge name, tagline, metadata
  styles/
    tokens.css                # Semantic CSS variables (surfaces, ink, status colors, fonts, radii)
  lib/
    engines/                  # PURE TypeScript domain engines (zero React/Next coupling, 100% Vitest tested)
      skill-graph.ts          # Evidence-gated state machine, expiry, ESCO/O*NET/NSQF, W3C VC JSON
      eligibility.ts          # Declarative versioned rule evaluator + reason codes
      fairness-simulator.ts   # Four-Fifths (0.80) adverse-impact math + Digital Twin What-If simulator
      workflow-engine.ts      # Industry visual workflow DAG executor (trigger -> condition -> action)
      inventory-forecast.ts   # Stockout prediction, reorder thresholds, operational anomaly scoring
      matcher.ts              # Explainable student <-> company / micro-bounty reason-coded matcher
      scheduler.ts            # Unified clash-free calendar engine (rooms + events + recruiter drives)
      audit-chain.ts          # SHA-256 hash-chain generator & tamper verification engine
      accreditation-export.ts # NAAC/NIRF SheetJS workbook & structured stats builder
    integrations/
      github.ts               # Live GitHub REST API ingestion + commit coherence + code snippet fetcher
      gemini.ts               # Gemini client + Zod schemas + deterministic fallback engine
      code-runner.ts          # Sandboxed Web Worker executor with infinite-loop timeout guard
      outreach.ts             # Bulk recruiter outreach templates + Resend / simulated reply tracker
    supabase/
      client.ts               # Browser Supabase client
      server.ts               # Server-component / Route Handler Supabase client (respects RLS)
      admin.ts                # Service-role client (ONLY for explicit admin/seed/demo auth routes)
  app/
    page.tsx                  # Landing showcase + 1-Click Judge Persona Switcher
    (auth)/                   # /login, /signup (Real Supabase Auth)
    student/                  # Student & Academic OS (Skills, Code Defense, Academics, Campus, Mock Drive, Bounties, Drives, Resume, Privacy)
    admin/                    # Campus & T&P Command Center (Dashboard, What-If Simulator, Campus Ops, Agent Control Room, Governance/NAAC)
    industry/                 # Industry Operations & Hiring OS (Ops & Inventory Analytics, Workflow Studio, Micro-Bounties, Verified Talent)
    passport/[handle]/        # Public zero-login Verified Skill Passport + QR + W3C VC export
    api/                      # Zod-validated Route Handlers
supabase/
  migrations/                 # Versioned SQL migrations + strict RLS policies + append-only triggers
  seed.sql                    # Dual-college + 4-industry realistic demo seed data
tests/                        # Vitest suites covering every core engine & RLS isolation
```

---

## 5. Non-Negotiable Domain Invariants (NEVER VIOLATE)

1. **Evidence-Gated Verification**:
   - A skill MUST NEVER be displayed or stored as `verified` without at least one active, non-expired evidence record (GitHub repo/commit, passed Code Defense, Industry Micro-Bounty, graded lab/portfolio, or mentor attestation).
   - Valid states: `claimed` → `observed` → `evidence_linked` → `verified` → `expired`.
   - Always support **non-CS/non-repo evidence** (labs, CAD/design/business portfolios, competitions, certificates) so non-CS students are never disadvantaged.
2. **Integrity Without Unreliable AI-Code-Detectors**:
   - NEVER compute or penalize students with "AI-generated code detector" percentages.
   - Verify authorship via **AI Code Defense** (repo-specific contextual Q&A), commit-history coherence, live modification/coding tasks, or mentor/industry sign-off.
3. **"AI Helps, Human Decides" (Mandatory Oversight Gate)**:
   - Any AI agent recommendation affecting student candidacy, "at-risk" classification, drive allocation, or high-impact operational actions MUST be created as `pending_human_review`.
   - Require an explicit human Approve or Override action (with reason note) before state transitions take effect. Log every proposal and decision.
4. **Explainability Everywhere (No Black-Box Ranking)**:
   - Every recruiter match, eligibility result, risk flag, and operational alert MUST include structured plain-language **Reason Codes**, contributing factors, confidence level, and clickable evidence links.
5. **Reproducible, Appealable Eligibility**:
   - Eligibility rules are declarative and versioned (`v1.0`, `v1.1`, ...). Every evaluation snapshots `rule_version_id` and exact student input values so students can inspect failed predicates and submit formal appeals.
6. **Fairness Monitoring (Four-Fifths Rule)**:
   - Evaluate selection/shortlisting across gender, category, branch, and college tier against the **0.80 impact-ratio benchmark** (NYC Local Law 144 / EU AI Act high-risk alignment). Flag disparities proactively in both the What-If Simulator and Governance Console.
7. **Strict Multi-Tenant Isolation & DPDP Compliance**:
   - Enforce PostgreSQL **Row-Level Security (RLS)** on every tenant-scoped table (`tenant_id`). Never use the service-role admin client to bypass tenant isolation in normal user queries.
   - Comply with India **DPDP Act 2023 + Rules 2025**: explicit purpose notices, granular consent toggles, instant GitHub access revocation, data export/erasure requests, and zero behavioral monitoring for under-18 users.
8. **Append-Only Tamper-Evident Audit Trail**:
   - Every profile change, verification event, eligibility decision, appeal, agent proposal, human approval, workflow run, and data access appends a row to `audit_log` chained via `SHA-256(prev_hash + canonical_payload)`.
   - DB triggers MUST block `UPDATE` and `DELETE` on `audit_log`.
9. **Zero-Crash Live Demo Guarantee**:
   - Every Gemini API call MUST gracefully fall back to high-quality deterministic logic if `GEMINI_API_KEY` is missing, invalid, or rate-limited.
   - Maintain **Hybrid Auth**: full real Supabase Auth PLUS **1-Click Demo Persona Switching** (*Student*, *Campus/T&P Admin*, *Industry Operator/Recruiter*) across 2 isolated college tenants so judges can explore every workflow in seconds.

---

## 6. Frontend & Styling Discipline (Dribbble Theme-Ready)

- **Semantic Tokens Only**: Define all colors, surfaces, borders, typography, radii, and shadows in `src/styles/tokens.css` using semantic tokens (e.g., `--bg-canvas`, `--bg-surface`, `--ink-primary`, `--accent-primary`, `--status-verified`, `--status-warning`, `--status-danger`).
- **No Scattered Hardcoded Palettes**: Avoid raw hex colors inside feature components so the user's Dribbble visual inspiration can be applied cleanly across the entire app in Phase 5 without touching business logic.
- **Accessibility**: Maintain keyboard navigation, `aria-label`s on icon buttons, focus rings, and WCAG AA contrast.
- **Global Command Bar**: Keep `cmdk` (`Ctrl+K`) wired to all major routes, personas, and quick actions.

---

## 7. Security & Code Quality Standards

- Validate **every** API Route Handler input (body, query, params) with `zod`; return structured `400` errors on failure.
- Set strict security headers in `src/middleware.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, CSP).
- Protect expensive API routes (GitHub ingestion, Gemini calls, Code Defense) with lightweight in-memory/per-user rate limiting.
- Keep pure business logic in `src/lib/engines/` so it is cleanly testable without spinning up a browser or database.
- On Windows PowerShell 5.1, use `;` (never `&&`) when chaining shell commands and verify `$LASTEXITCODE`.

---

## 8. Verification Checklist (Run Before Any Major Commit or Submission)

```powershell
npx tsc --noEmit
npm run lint
npm run test
npm run build
git branch -a
```

Confirm:
1. Zero TypeScript, ESLint, test, or Next.js build errors.
2. `git branch -a` shows **only `main`**.
3. Tracked repository size is strictly **`< 10 MB`** (`git count-objects -vH`).
4. No `.env` or secret values are staged or committed (`git status`).
5. Live deployed Vercel URL loads all 4 suites + Public `/passport/[handle]` + RLS/Audit Integrity Audit cleanly.

---

## 9. Phased Progress Tracker (Keep Updated!)

| Phase | Milestone | Status |
|---|---|---|
| **Phase 0** | Git single-branch setup (`main`) + public GitHub remote + Next.js/TS/Tailwind/`shadcn`/Vitest scaffold | `done` |
| **Phase 1** | Supabase schema (`001_initial_schema.sql`), strict RLS policies, dual-college + 4-industry `seed.sql`, Hybrid Auth + 1-Click Persona Switcher | `pending` |
| **Phase 2** | Pure Core Engines (`src/lib/engines/*`) + 100% passing Vitest test suite | `pending` |
| **Phase 3** | Live GitHub ingestion, Gemini + deterministic fallback, Monaco Web Worker Code Runner, API routes, Live RLS & Hash-Chain Integrity endpoint | `pending` |
| **Phase 4** | Full 4-Suite Platform UI (Student & Academic OS, Campus & T&P Command Center, Industry Ops & Workflow Studio, Public QR Passport, `Ctrl+K` Command Bar) | `pending` |
| **Phase 5** | Apply user's Dribbble visual design system, comprehensive `README.md`, full compliance & E2E audit, live Vercel deployment | `pending` |
