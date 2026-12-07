# OrbitBridge — Unified Smart Campus & Industry Operations Ecosystem

> **Track**: *Campus & Industries | Build Smarter Ecosystems*  
> **Live Architecture**: 4 Connected Ecosystem Suites · Multi-Tenant PostgreSQL RLS · Evidence-Gated Skill DNA · Four-Fifths Fairness Digital Twin · Visual Workflow Automation Studio · Zero-Login QR Skill Passport

---

## Core Innovation & Architecture

Most campus or industry platforms solve only half the problem—either basic everyday campus utilities without career intelligence, or disconnected AI hiring widgets without real institutional workflows. **OrbitBridge** unifies **daily Campus OS + Industry Operations OS** around one shared **Live Intelligence & Cryptographic Verification Backbone**:

```mermaid
flowchart TB
  CMD["Global Ctrl+K Command Palette & Hybrid Role/Tenant Shell"]
  CAMPUS["1. Smart Campus Daily OS\nAcademic Copilot · Lab Proof · QR Events · Clash-Free Room Booking · AI Helpdesk"]
  TALENT["2. Verified Skill & Placement Intelligence\nGitHub + Non-CS Vault · AI Code Defense · 3-Round Monaco Mock Drive · What-If 4/5ths Simulator"]
  INDUSTRY["3. Industry Operations & Hiring OS\nInventory & Supply Health · React Flow Workflow Studio · R&D Micro-Bounties · Explainable Talent"]
  TRUST["4. Multi-Tenant Trust & Public Layer\nHuman-in-the-Loop Agents · DPDP 2023 Vault · SHA-256 Audit Chain · Public QR Passport + W3C VC"]

  CMD --> CAMPUS & TALENT & INDUSTRY & TRUST
  CAMPUS --> TALENT
  INDUSTRY <--> TALENT
  TALENT & INDUSTRY --> TRUST
```

---

## Key Differentiators & Domain Invariants

1. **Evidence-Gated Skill Graph (`Claimed → Observed → Evidence-Linked → Verified → Expired`)**:
   - No skill can ever enter `verified` without at least one active, non-expired evidence record (GitHub repo/commit, passed Code Defense, Industry Micro-Bounty, graded academic lab, CAD/design portfolio, or QR event check-in).
   - Full support for **non-CS disciplines** (Mechanical CAD/FEA, ECE Verilog/ROS2, Biotech HPLC assays, Business Supply Chain).
   - Mapped to **ESCO / O\*NET / NSQF** with **W3C Verifiable Credential v2.0** JSON export.
2. **Authorship Verification Without Unreliable AI-Code Detectors**:
   - Zero AI-generated code percentage penalties. Authorship is verified through **AI Code Defense** (3 repo-specific architectural & debugging questions) and commit coherence.
3. **"AI Helps, Human Decides" Oversight Gate**:
   - All 4 autonomous agents (*JD Demand Profiler*, *Placement Risk Forecaster*, *Clash-Free Drive Scheduler*, *Campus Ops Optimizer*) emit proposals in `pending_human_review` requiring explicit human approval/override + reason notes.
4. **Digital Twin What-If & Four-Fifths (`0.80`) Fairness Simulator**:
   - Models CGPA cutoffs, backlog caps, and 2-week skill bootcamps *before* publishing versioned eligibility rules—proactively flagging adverse impact across gender, category, and branch.
5. **Industry Operations & Closed-Loop Micro-Bounties**:
   - Monitors SKU days-to-stockout and supplier lead-time anomalies, automates **Trigger → Condition → Action** pipelines in React Flow, and converts bottlenecks in 1 click into **Campus Micro-Bounties**.
6. **Multi-Tenant RLS + DPDP 2023 + SHA-256 Append-Only Audit Log**:
   - Strict isolation across 2 seeded Colleges (*Apex Institute of Technology*, *Horizon University*) and 4 Industry Orgs (*Nexus Cloud Systems*, *FinGrid Analytics*, *AeroForge Manufacturing*, *MedNova Labs*), backed by PostgreSQL RLS policies, an `UPDATE/DELETE`-blocking DB trigger, and SHA-256 chain verification.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router), React 19, TypeScript (`strict: true`), Tailwind CSS v4
- **Database & Auth**: Supabase (PostgreSQL + Row-Level Security + Hybrid Demo Persona Switcher)
- **AI & Connectors**: `@google/genai` (Gemini API with deterministic fallback), GitHub REST API v3, Sandboxed Web Worker JS code runner, Resend API (with simulated reply tracker)
- **UI & Visualization**: `shadcn/ui` + `@radix-ui/*`, `cmdk` (`Ctrl+K`), `@xyflow/react` (React Flow), `@monaco-editor/react`, `@tanstack/react-table`, `recharts`, `xlsx` (SheetJS NAAC/NIRF export), `qrcode.react`
- **Validation & Testing**: `zod`, `vitest` + `@testing-library/react`

---

## Local Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your credentials (or keep placeholders to run immediately with the built-in multi-tenant runtime store and deterministic AI fallback):

```bash
cp .env.example .env.local
```

Keys in `.env.example`:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY` *(optional — deterministic fallback runs automatically if omitted)*
- `GITHUB_TOKEN` *(optional — raises GitHub REST API limit from 60 to 5,000 req/hr)*
- `RESEND_API_KEY` *(optional — enables live recruiter email delivery)*
- `NEXT_PUBLIC_APP_URL`

### 3. Provision Supabase Database (When Connecting Live Supabase)
Run the SQL files in order inside your Supabase SQL Editor:
1. `supabase/migrations/001_initial_schema.sql` (creates all 7 schema groups, RLS policies, and append-only `audit_log` trigger)
2. `supabase/seed.sql` (seeds dual colleges, 4 industries, taxonomy, resources, and sample inventory)

### 4. Run Development Server & Verification Suite
```bash
npm run dev
npm run test
npx tsc --noEmit
npm run lint
npm run build
```

---

## Deploying to Vercel

1. Connect the `NotNirav/OrbitBridge` repository (`main` branch) in Vercel.
2. Add the environment variables from `.env.example` in **Vercel Project Settings → Environment Variables**.
3. Deploy — Next.js App Router builds and serves all 4 suites, API route handlers, and `/passport/[handle]` out of the box.
