# AGENTS.md — OrbitBridge Engineering Guide

> Persistent engineering guidelines and domain invariants for developers and AI coding assistants working on **OrbitBridge**.

---

## 1. Project Overview

- **Product Name**: **OrbitBridge** (centralized in `src/config/brand.ts` — always import from there rather than hardcoding brand strings).
- **Mission**: A unified, multi-tenant **Smart Campus & Industry Operations** platform combining daily campus and business workflows with evidence-verified skill credentials, human-in-the-loop AI assistants, and tamper-evident governance.
- **Architecture Docs**: See [`docs/architecture.md`](./docs/architecture.md) for the full topology, schema tables, and route map.

---

## 2. Tech Stack & Conventions

- **Framework & Language**: Next.js 15 (App Router), React 19, TypeScript (`strict: true`), Tailwind CSS v4.
- **Database & Auth**: Supabase (PostgreSQL + Auth + Row-Level Security), with an automatic tenant-scoped in-memory fallback store (`src/lib/data/store.ts`) for local development without external keys.
- **AI & External Connectors**:
  - `@google/genai` (Gemini API) — always paired with a deterministic fallback engine (`src/lib/integrations/gemini.ts`).
  - GitHub REST API v3 (`src/lib/integrations/github.ts`).
  - Sandboxed in-browser Web Worker JS test runner (`src/lib/integrations/code-runner.ts`).
  - Resend API + built-in simulated outreach tracker (`src/lib/integrations/outreach.ts`).
- **UI & Data Libraries**:
  - Radix UI primitives + `lucide-react` + `cmdk` (`Ctrl+K` Command Palette)
  - `@xyflow/react` (Skill DNA Graph, Visual Workflow Studio, Career Roadmaps)
  - `@monaco-editor/react` (In-browser code editor)
  - `@tanstack/react-table` (Enterprise data tables)
  - `recharts` (Analytics & fairness charts)
  - `xlsx` (SheetJS Excel exports) + `qrcode.react` (QR Attendance & Public Skill Passports)
  - `zod` (strict API & schema validation)
  - `vitest` + `@testing-library/react` (automated test suite)

---

## 3. Repository Layout

```text
docs/
  architecture.md             # System topology, domain engines, DB schema, route map
  screenshots/                # Application screenshots
src/
  config/brand.ts             # Single source of truth for brand name, tagline, metadata
  styles/tokens.css           # Semantic CSS variables (surfaces, ink, status colors, fonts, radii)
  lib/
    engines/                  # Pure TypeScript domain engines (zero React/Next coupling, Vitest tested)
      skill-graph.ts          # Evidence-gated state machine, expiry, ESCO/O*NET/NSQF, W3C VC JSON
      eligibility.ts          # Declarative versioned rule evaluator + reason codes
      fairness-simulator.ts   # Four-Fifths (0.80) adverse-impact math + What-If simulator
      workflow-engine.ts      # Visual workflow DAG executor (trigger -> condition -> action)
      inventory-forecast.ts   # Stockout prediction, reorder thresholds, anomaly scoring
      matcher.ts              # Explainable student <-> company / micro-bounty matcher
      scheduler.ts            # Unified clash-free calendar engine
      audit-chain.ts          # SHA-256 hash-chain generator & tamper verification
      accreditation-export.ts # NAAC/NIRF SheetJS workbook & stats builder
      roadmaps.ts             # Career roadmap DAG catalog & vault sync
      rls-simulator.ts        # Cross-tenant isolation verifier
    http/parse-json.ts        # Safe JSON request body parser returning HTTP 400 on malformed input
    integrations/             # Gemini + fallback, GitHub, Web Worker runner, Resend outreach
    security/rate-limit.ts    # Sliding-window rate limiter
    supabase/                 # Browser, server (RLS), and admin Supabase clients
  app/
    page.tsx                  # Landing page + 1-click workspace persona switcher
    (auth)/                   # /login, /signup
    student/                  # Student & Academic OS
    admin/                    # Campus & T&P Command Center
    industry/                 # Industry Operations & Hiring Portal
    passport/[handle]/        # Public zero-login Verified Skill Passport + QR + W3C VC verifier
    api/                      # Zod-validated Route Handlers
supabase/
  migrations/                 # Versioned SQL migrations, RLS policies, append-only triggers, grants
  seed.sql                    # Multi-tenant sample seed data
tests/                        # Vitest unit, API integration, and UI/a11y test suites
```

---

## 4. Core Domain Invariants

1. **Evidence-Gated Verification**:
   - A skill MUST NOT be marked `verified` without at least one active, non-expired evidence record (GitHub repo/commit, passed Code Defense, Industry Micro-Bounty, graded lab/portfolio, or mentor attestation).
   - Valid states: `claimed` → `observed` → `evidence_linked` → `verified` → `expired`.
   - Always maintain first-class support for **non-CS/non-repo evidence** (labs, CAD/design/business portfolios, competitions, certificates).
2. **Authorship Verification Without AI-Code Detectors**:
   - Never compute or penalize students with "AI-generated code detector" percentages.
   - Verify authorship via **AI Code Defense** (repo-specific contextual Q&A), commit-history coherence, live sandboxed coding tasks, or mentor/industry sign-off.
3. **Human-in-the-Loop Oversight**:
   - AI agent recommendations affecting student candidacy, "at-risk" classification, drive allocation, or high-impact operational actions MUST initialize as `pending_human_review` (or `awaiting_human_approval` in workflows).
   - Require an explicit human Approve or Override action (with reason note) before state transitions take effect, and record every decision in the audit log.
4. **Explainability Everywhere**:
   - Every recruiter match, eligibility result, risk flag, and operational alert MUST include structured plain-language reason codes, contributing factors, confidence level, and clickable evidence links.
5. **Versioned, Appealable Eligibility**:
   - Eligibility rules are declarative and versioned (`v1.0`, `v1.1`, ...). Every evaluation snapshots `rule_version_id` and exact student input values so failed predicates can be inspected and appealed.
6. **Fairness Monitoring (Four-Fifths Rule)**:
   - Evaluate selection/shortlisting across gender, category, and branch against the **0.80 impact-ratio benchmark** and surface disparities proactively in the What-If Simulator.
7. **Multi-Tenant Isolation & DPDP Compliance**:
   - Enforce PostgreSQL **Row-Level Security (RLS)** on every tenant-scoped table (`tenant_id`). Never use the service-role admin client to bypass tenant isolation in normal user queries.
   - Maintain India DPDP Act 2023 + Rules 2025 consent controls: purpose notices, granular toggles, instant GitHub access revocation, data export/erasure requests, and zero behavioral monitoring for under-18 users.
8. **Append-Only Tamper-Evident Audit Trail**:
   - Append profile changes, verification events, eligibility decisions, appeals, agent proposals, human approvals, workflow runs, and data access to `audit_log` chained via `SHA-256(prev_hash + canonical_payload)`.
   - DB triggers block `UPDATE` and `DELETE` on `audit_log`.
9. **Resilient External Integrations**:
   - Every external API call (Gemini, GitHub, Resend) must gracefully fall back to deterministic local behavior when credentials are omitted or rate-limited.

---

## 5. Frontend, Security & Code Quality Standards

- **Semantic Tokens**: Define colors, surfaces, borders, typography, radii, and shadows in `src/styles/tokens.css` using semantic tokens (`--bg-canvas`, `--bg-surface`, `--ink-primary`, `--accent-primary`, etc.).
- **Accessibility**: Maintain keyboard navigation, skip links, `aria-label`s on icon buttons, focus rings, and WCAG AA contrast.
- **API Validation**: Parse request JSON with `parseJsonBody()` (`src/lib/http/parse-json.ts`) and validate inputs with `zod`, returning structured `400` responses on failure.
- **Security Headers & Rate Limiting**: Maintain strict headers in `src/middleware.ts` and protect expensive routes (GitHub ingestion, Gemini calls, Code Defense) with `src/lib/security/rate-limit.ts`.
- **No Secrets in Git**: Never commit `.env`, `.env.local`, or real API keys. Keep `.env.example` updated with placeholder values only.

---

## 6. Verification Checklist

Run before committing changes:

```bash
npx tsc --noEmit
npm run lint
npm run test
npm run build
```

Confirm zero TypeScript, ESLint, Vitest, or Next.js build errors, and verify `git status` contains no untracked secrets or build artifacts.
