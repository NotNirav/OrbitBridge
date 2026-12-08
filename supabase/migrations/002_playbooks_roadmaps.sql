-- OrbitBridge Migration 002: Career Roadmaps, Industry Playbooks, Private Hirer Notes & Campus CRM
-- Strictly tenant-scoped with PostgreSQL Row-Level Security

CREATE TABLE IF NOT EXISTS student_roadmap_progress (
  student_id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  active_track_id TEXT NOT NULL DEFAULT 'backend',
  streak_days INTEGER NOT NULL DEFAULT 1,
  node_statuses JSONB NOT NULL DEFAULT '{}'::jsonb,
  node_notes JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS industry_targets (
  id TEXT PRIMARY KEY,
  industry_tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Hiring', 'Operations', 'Bounties')),
  current_value NUMERIC(10,2) NOT NULL,
  target_value NUMERIC(10,2) NOT NULL,
  unit TEXT NOT NULL,
  quarter TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS hiring_tactics (
  id TEXT PRIMARY KEY,
  industry_tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  role_title TEXT NOT NULL,
  sourcing_tactic TEXT NOT NULL,
  must_verify_signals JSONB NOT NULL DEFAULT '[]'::jsonb,
  interview_stages JSONB NOT NULL DEFAULT '[]'::jsonb,
  red_flags JSONB NOT NULL DEFAULT '[]'::jsonb,
  green_flags JSONB NOT NULL DEFAULT '[]'::jsonb,
  offer_positioning TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS hirer_notes (
  id TEXT PRIMARY KEY,
  industry_tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  author_id TEXT NOT NULL REFERENCES profiles(id),
  student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tag TEXT NOT NULL CHECK (tag IN ('Strong Hire', 'Follow-Up Needed', 'Fast-Track Offer', 'Technical Deep-Dive')),
  ratings JSONB NOT NULL,
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS campus_targets (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  branch TEXT NOT NULL,
  target_placement_pct INTEGER NOT NULL,
  current_placed_pct INTEGER NOT NULL,
  target_verified_pct INTEGER NOT NULL,
  season TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS recruiter_crm_notes (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Confirmed', 'In Talks', 'Follow-up Due')),
  last_outreach_date DATE NOT NULL,
  next_action TEXT NOT NULL,
  note TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE student_roadmap_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE industry_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE hiring_tactics ENABLE ROW LEVEL SECURITY;
ALTER TABLE hirer_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE campus_targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE recruiter_crm_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY roadmap_progress_tenant ON student_roadmap_progress
  FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));

-- Strictly isolated to active industry organization (zero cross-company or student leakage)
CREATE POLICY industry_targets_tenant ON industry_targets
  FOR ALL USING (industry_tenant_id IN (SELECT current_user_tenant_ids()));

CREATE POLICY hiring_tactics_tenant ON hiring_tactics
  FOR ALL USING (industry_tenant_id IN (SELECT current_user_tenant_ids()));

CREATE POLICY hirer_notes_tenant ON hirer_notes
  FOR ALL USING (industry_tenant_id IN (SELECT current_user_tenant_ids()));

CREATE POLICY campus_targets_tenant ON campus_targets
  FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));

CREATE POLICY recruiter_crm_tenant ON recruiter_crm_notes
  FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
