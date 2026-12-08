# OrbitBridge — Technical Architecture & Evaluation Guide

This document provides a structured, code-grounded architectural map of **OrbitBridge** for technical reviewers and automated evaluators. Every path, schema table, route, algorithm, and test cited below maps directly to files in this repository.

---

## 1. High-Level System Topology

OrbitBridge follows a **Clean Core Domain** architecture inside a single Next.js 15 App Router TypeScript (`strict: true`) codebase:

```mermaid
flowchart LR
  subgraph UI["Presentation Layer (25 App Router Pages)"]
    LP["/ (Landing + Persona Switcher)"]
    STU["/student/* (11 pages)"]
    ADM["/admin/* (5 pages)"]
    IND["/industry/* (5 pages)"]
    PUB["/passport/[handle] (Public QR + VC)"]
    AUTH["/login, /signup"]
  end

  subgraph API["API & Security Boundary"]
    MW["src/middleware.ts\n(CSP & Security Headers)"]
    RL["src/lib/security/rate-limit.ts\n(Sliding-Window Rate Limiter)"]
    ROUTES["src/app/api/** (40 Zod-Validated Route Handlers)"]
    SESS["src/lib/auth/session.ts\n(Hybrid Supabase + Demo Persona Resolver)"]
  end

  subgraph CORE["Pure Domain Engines (11 Modules · Zero UI Coupling)"]
    SG["skill-graph.ts"]
    EL["eligibility.ts"]
    FS["fairness-simulator.ts"]
    MT["matcher.ts"]
    WF["workflow-engine.ts"]
    IV["inventory-forecast.ts"]
    SC["scheduler.ts"]
    AC["audit-chain.ts"]
    AE["accreditation-export.ts"]
    RM["roadmaps.ts"]
    RLS["rls-simulator.ts"]
  end

  subgraph EXT["Integrations & Data Layer"]
    GEM["gemini.ts\n(gemini-3.5-flash-lite + Fallback)"]
    GH["github.ts\n(GitHub REST v3)"]
    CR["code-runner.ts\n(Browser Web Worker Sandbox)"]
    OUT["outreach.ts\n(Resend + Tracker)"]
    DB["Supabase PostgreSQL (37 Tables + RLS + Trigger)\n& Runtime Tenant-Scoped Store"]
  end

  UI --> MW --> ROUTES
  ROUTES --> RL & SESS
  ROUTES --> CORE & EXT
  CORE --> DB
```

---

## 2. Pure Domain Engines (`src/lib/engines/`)

All core business logic is isolated from React and Next.js inside `src/lib/engines/` so every invariant is deterministic and directly unit-tested in `tests/`.

| Engine Module | Exported Functions | Key Algorithmic Invariants | Test Suite |
|---|---|---|---|
| `skill-graph.ts` | `hasActiveVerifiedEvidence`, `transitionSkillStatus`, `evaluateSkillExpiries`, `buildW3CVerifiableCredential`, `verifyCredentialPayload`, `buildSkillGraphLayout` | Enforces `claimed -> observed -> evidence_linked -> verified -> expired`; throws on `verified` without non-expired verified evidence; 365-day verification window; W3C VC v2.0 JSON + tamper-checking digest + artifact hash lookup. | `tests/skill-graph.test.ts` (5 tests) |
| `eligibility.ts` | `evaluateEligibility` | Evaluates pinned `EligibilityRuleVersion` predicates (`cgpa >=`, `backlogs <=`, `branch in`, `verifiedSkill`); returns per-predicate `PASS_*`/`FAIL_*` reason codes and exact student input snapshot for appeals. | `tests/eligibility.test.ts` (2 tests) |
| `fairness-simulator.ts` | `runWhatIfFairnessSimulation` | Compares baseline policy vs. custom cutoffs + 2-week skill bootcamp uplift (`0-100%`); computes `impactRatioVsHighest` across `gender`, `category`, and `branch`; triggers Four-Fifths (`< 0.80`) adverse-impact alerts for groups with `n >= 2`. | `tests/fairness-simulator.test.ts` (2 tests) |
| `matcher.ts` | `matchStudentsToRequirements` | Transparent weighted scoring (`0-100`): `60` pts across required skills (`100%` verified, `55%` evidence-linked), `+8` per Code-Defended skill, up to `+20` CGPA bonus, `+15` Industry Micro-Bounty bonus; emits confidence tier, reason codes, and proof URLs. | `tests/matcher.test.ts` (1 test) |
| `workflow-engine.ts` | `executeWorkflowDAG` | Kahn topological sort over visual DAG nodes/edges; throws on cyclic graphs; evaluates numeric condition operators; queues actions with `requiresApproval: true` into `awaiting_human_approval`. | `tests/workflow-engine.test.ts` (3 tests) |
| `inventory-forecast.ts` | `analyzeInventoryPortfolio` | Computes `daysToStockout = currentStock / max(0.1, dailyBurnRate)`, supplier delay anomaly (`leadTimeDays - expectedLeadTimeDays >= 3`), severity tiering, `leadTimeDays + 14` reorder quantities, INR PO cost, and micro-bounty suggestions. | `tests/inventory-forecast.test.ts` (1 test) |
| `scheduler.ts` | `buildUnifiedCalendar`, `intervalsOverlap`, `detectScheduleConflicts`, `suggestConflictFreeSlots` | Merges drives, events, and confirmed bookings onto one venue timeline; validates `endTime > startTime`; detects overlaps and finds conflict-free 2-hour slots across a 48-hour search window. | `tests/scheduler.test.ts` (2 tests) |
| `audit-chain.ts` | `canonicalizeJson`, `computeEntryHash`, `appendAuditEntry`, `verifyAuditChain` | Deterministic sorted-key JSON canonicalization + Node `crypto` SHA-256 chain from `GENESIS_HASH` (`64` zeros); reports exact `brokenAtSeq` on payload edit or link break. | `tests/audit-chain.test.ts` (1 test) |
| `accreditation-export.ts` | `computeNaacNirfMetrics`, `buildNaacNirfWorkbookBuffer` | Aggregates branch-wise verified skill coverage, average CGPA, shortlists/offers, and average CTC (LPA); builds a 3-sheet `.xlsx` workbook (`NAAC_NIRF_Overview`, `Branch_Outcomes`, `Student_Skill_Ledger`) via `xlsx`. | `tests/accreditation-export.test.ts` (1 test) |
| `roadmaps.ts` | `ROADMAP_CATALOG`, `resolveRoadmapTrack`, `validateRoadmapCatalog` | 5 tracks (`backend`, `full-stack`, `ai-data`, `devops`, `mechanical-cad`); DFS cycle validator; auto-marks nodes `verified` whenever the student's linked `skillId` is `verified`. | `tests/roadmaps.test.ts` (2 tests) |
| `rls-simulator.ts` | `verifyTenantRlsIsolation` | Audits strict zero cross-tenant leakage between `tenant-apex` and `tenant-horizon` across core tenant-scoped collections. | `tests/rls-isolation.test.ts` (2 tests) |

**Automated Test Status**: `14` test files · `41` passing tests (`npm run test`), covering all 11 pure domain engines, malformed-JSON/rate-limiter edge cases (`tests/input-validation.test.ts`), live Next.js API Route Handler integration (`tests/api-routes.test.ts`), and React Testing Library UI/accessibility boundaries (`tests/ui-accessibility.test.tsx`).

---

## 3. External Integrations & Zero-Crash Fallbacks (`src/lib/integrations/`)

| Module | Live External Service | Fallback / Safety Design |
|---|---|---|
| `gemini.ts` | `@google/genai` (`gemini-3.5-flash-lite`) with `responseMimeType: "application/json"` + Zod schema validation | If `GEMINI_API_KEY` is missing, placeholder, or errors, degrades cleanly to deterministic engineering rubrics (Code Defense questions/scoring, Study Copilot flashcards/viva, Helpdesk SLA triage, Mock Interview evaluation). Returns `engine: "gemini" | "deterministic"`. |
| `github.ts` | GitHub REST API v3 (`/users/{u}`, `/repos`, `/commits`), optionally authenticated with `GITHUB_TOKEN` | Maps languages (`TypeScript`, `Python`, `SQL`, `Dockerfile`, `C++`, `Verilog`, `Go`, `Rust`, etc.) to taxonomy skill IDs; computes commit coherence (never an AI-code detector %); falls back safely on HTTP rate limits. |
| `code-runner.ts` | Browser Web Worker (`Blob` + `URL.createObjectURL`) | Executes untrusted candidate JS `solve(input)` against visible + hidden test cases off the main thread with a hard `2500ms` termination guard against infinite loops. |
| `outreach.ts` | Resend API (`https://api.resend.com/emails`) | Uses live Resend delivery when `RESEND_API_KEY` is present; falls back to built-in simulated outreach & recruiter reply tracker otherwise. |

---

## 4. Multi-Tenant PostgreSQL Schema & RLS (`supabase/`)

The SQL migrations define **37 tables** across 8 functional domains:

1. **Core Multi-Tenant & Auth** (`001_initial_schema.sql`): `tenants`, `profiles`, `tenant_memberships`
2. **Evidence-Gated Skill Graph** (`001_initial_schema.sql`): `skill_taxonomy`, `student_skills`, `skill_evidence`, `code_defense_sessions`
3. **Smart Campus OS** (`001_initial_schema.sql`): `campus_resources`, `campus_events`, `event_registrations`, `resource_bookings`, `helpdesk_tickets`, `academic_submissions`
4. **Industry Operations & Micro-Bounties** (`001_initial_schema.sql`): `inventory_assets`, `ops_metrics_snapshots`, `automation_workflows`, `workflow_runs`, `industry_bounties`, `bounty_submissions`
5. **Placements, Appeals & Mock Drives** (`001_initial_schema.sql`): `placement_drives`, `eligibility_rule_versions`, `drive_applications`, `eligibility_appeals`, `mock_question_bank`, `mock_drive_attempts`
6. **Learning & Autonomous Agents** (`001_initial_schema.sql`): `learning_paths`, `learning_tasks`, `agent_proposals`, `outreach_campaigns`
7. **Privacy & Immutable Governance** (`001_initial_schema.sql`): `consent_records`, `audit_log`
8. **Roadmaps, Playbooks & CRM** (`002_playbooks_roadmaps.sql`): `student_roadmap_progress`, `industry_targets`, `hiring_tactics`, `hirer_notes`, `campus_targets`, `recruiter_crm_notes`

### Database-Level Security Guarantees
- **Row-Level Security (`ENABLE ROW LEVEL SECURITY`)**: Applied across all tenant-scoped tables using `current_user_tenant_ids()` (`SECURITY DEFINER` SQL helper joining `tenant_memberships` and `profiles.auth_user_id = auth.uid()`).
- **Private Industry Playbook Isolation**: `industry_targets`, `hiring_tactics`, and `hirer_notes` enforce `industry_tenant_id IN (SELECT current_user_tenant_ids())`—never exposed to competing companies or college tenants.
- **Append-Only Audit Immutability**: Trigger `trg_audit_log_no_update` (`BEFORE UPDATE OR DELETE ON audit_log`) executes `prevent_audit_log_mutation()`, raising a PostgreSQL security exception on any mutation attempt.
- **Explicit PostgREST Grants (`003_schema_grants.sql`)**: Grants standard role privileges to `anon`, `authenticated`, and `service_role` while preserving RLS enforcement.

---

## 5. Complete Route Map

### UI Routes (25 Pages)

| Suite | Routes |
|---|---|
| **Public & Auth (4)** | `/`, `/login`, `/signup`, `/passport/[handle]` |
| **Student & Academic OS (11)** | `/student`, `/student/roadmaps`, `/student/skills`, `/student/defense`, `/student/mock-drive`, `/student/resume`, `/student/academics`, `/student/campus`, `/student/bounties`, `/student/drives`, `/student/privacy` |
| **Campus & T&P Admin (5)** | `/admin`, `/admin/simulator`, `/admin/agents`, `/admin/campus-ops`, `/admin/governance` |
| **Industry Ops & Hiring (5)** | `/industry`, `/industry/workflows`, `/industry/playbook`, `/industry/talent`, `/industry/bounties` |

### API Route Handlers (40 Endpoints under `src/app/api/`)

| Domain | Endpoints |
|---|---|
| **Auth & Workspace (5)** | `/api/auth/login`, `/api/auth/signup`, `/api/auth/persona`, `/api/auth/session`, `/api/workspace` |
| **Skills, GitHub & Defense (5)** | `/api/github/ingest`, `/api/skills/evidence`, `/api/skills/vc`, `/api/defense/start`, `/api/defense/evaluate` |
| **Student Career & Academics (6)** | `/api/student/roadmaps`, `/api/academics/copilot`, `/api/academics/submit-lab`, `/api/mock-drive/interview`, `/api/mock-drive/complete`, `/api/privacy` |
| **Campus Operations (4)** | `/api/campus/bookings`, `/api/campus/events/rsvp`, `/api/campus/events/checkin`, `/api/campus/helpdesk` |
| **Drives, Appeals & Simulator (6)** | `/api/drives`, `/api/drives/rules`, `/api/drives/apply`, `/api/drives/appeals`, `/api/simulator/run`, `/api/outreach` |
| **Human-in-the-Loop Agents & Governance (5)** | `/api/agents/run`, `/api/agents/review`, `/api/admin/playbook`, `/api/governance/audit-check`, `/api/governance/export-naac` |
| **Industry Ops, Workflows, Bounties & Talent (8)** | `/api/industry/inventory`, `/api/industry/workflows`, `/api/industry/workflows/run`, `/api/industry/playbook`, `/api/industry/talent`, `/api/bounties`, `/api/bounties/submit`, `/api/bounties/review` |
| **Public Passport (1)** | `/api/passport/[handle]` |

---

## 6. Security & Compliance Controls

- **Input Validation & Malformed-JSON Protection**: Every `POST`/`PATCH` API Route Handler parses request bodies through `parseJsonBody()` (`src/lib/http/parse-json.ts`) and validates payloads with `zod`, returning structured HTTP `400` responses on malformed JSON or schema failures instead of HTTP `500` errors.
- **Error & 404 Boundaries**: Global accessible recovery views in `src/app/error.tsx` and `src/app/not-found.tsx`.
- **HTTP Security Headers (`src/middleware.ts`)**: Enforces `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and a strict `Content-Security-Policy` permitting only self, GitHub API, Supabase, Gemini API, jsDelivr (Monaco), and `worker-src 'self' blob:`.
- **India DPDP Act 2023 + Rules 2025**: Purpose-specific student consent toggles (`recruiter_talent_discovery`, GitHub access revocation, public passport visibility, data export/erasure workflow) enforced in `/student/privacy` and `src/lib/data/store.ts`, plus `is_minor` flag support.
- **Mandatory Human Oversight**: Agent proposals created via `POST /api/agents/run` always initialize in `pending_human_review`, and sensitive workflow actions initialize in `awaiting_human_approval`.
