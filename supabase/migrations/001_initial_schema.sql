-- OrbitBridge Multi-Tenant PostgreSQL Schema + Strict RLS + Append-Only Audit Chain
-- Compatible with Supabase PostgreSQL 15+

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. CORE MULTI-TENANT & AUTH
-- ============================================================================
CREATE TABLE IF NOT EXISTS tenants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('college', 'industry')),
  tier TEXT,
  sector TEXT,
  location TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  auth_user_id UUID UNIQUE,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('student', 'campus_admin', 'tp_officer', 'industry_admin', 'recruiter')),
  full_name TEXT NOT NULL,
  handle TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  branch TEXT,
  batch_year INTEGER,
  cgpa NUMERIC(4,2),
  backlogs INTEGER DEFAULT 0,
  gender TEXT,
  category TEXT,
  college_tier TEXT,
  github_username TEXT,
  target_role TEXT,
  is_minor BOOLEAN NOT NULL DEFAULT false,
  is_public_passport BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS tenant_memberships (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (profile_id, tenant_id)
);

-- ============================================================================
-- 2. EVIDENCE-GATED SKILL GRAPH
-- ============================================================================
CREATE TABLE IF NOT EXISTS skill_taxonomy (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  domain TEXT NOT NULL,
  esco_uri TEXT NOT NULL,
  onet_code TEXT NOT NULL,
  nsqf_level INTEGER NOT NULL,
  prerequisites JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS student_skills (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES skill_taxonomy(id),
  status TEXT NOT NULL CHECK (status IN ('claimed', 'observed', 'evidence_linked', 'verified', 'expired')),
  proficiency INTEGER NOT NULL CHECK (proficiency BETWEEN 0 AND 100),
  defended BOOLEAN NOT NULL DEFAULT false,
  last_verified_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS skill_evidence (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES skill_taxonomy(id),
  source_type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  proof_url TEXT NOT NULL,
  artifact_hash TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN ('pending', 'verified', 'rejected', 'expired')),
  verified_by TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS code_defense_sessions (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  skill_id TEXT NOT NULL REFERENCES skill_taxonomy(id),
  repo_name TEXT NOT NULL,
  code_snippet TEXT NOT NULL,
  questions JSONB NOT NULL,
  answers JSONB NOT NULL,
  overall_score INTEGER NOT NULL,
  passed BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 3. SMART CAMPUS OS
-- ============================================================================
CREATE TABLE IF NOT EXISTS campus_resources (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  kind TEXT NOT NULL,
  capacity INTEGER NOT NULL,
  equipment JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS campus_events (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  venue_id TEXT NOT NULL REFERENCES campus_resources(id),
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  awarded_skill_id TEXT NOT NULL REFERENCES skill_taxonomy(id),
  qr_code_token TEXT NOT NULL,
  capacity INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS event_registrations (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  event_id TEXT NOT NULL REFERENCES campus_events(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  checked_in BOOLEAN NOT NULL DEFAULT false,
  checked_in_at TIMESTAMPTZ,
  UNIQUE (event_id, student_id)
);

CREATE TABLE IF NOT EXISTS resource_bookings (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  resource_id TEXT NOT NULL REFERENCES campus_resources(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  booked_by_id TEXT NOT NULL REFERENCES profiles(id),
  purpose TEXT NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed'
);

CREATE TABLE IF NOT EXISTS helpdesk_tickets (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  requester_id TEXT NOT NULL REFERENCES profiles(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  priority TEXT NOT NULL,
  ai_triage_summary TEXT NOT NULL,
  sla_hours INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS academic_submissions (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES profiles(id),
  course_code TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  skill_id TEXT NOT NULL REFERENCES skill_taxonomy(id),
  grade TEXT NOT NULL,
  evidence_id TEXT NOT NULL REFERENCES skill_evidence(id),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 4. INDUSTRY OPERATIONS OS
-- ============================================================================
CREATE TABLE IF NOT EXISTS inventory_assets (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  sku TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  supplier TEXT NOT NULL,
  current_stock INTEGER NOT NULL,
  reorder_point INTEGER NOT NULL,
  daily_burn_rate NUMERIC(10,2) NOT NULL,
  lead_time_days INTEGER NOT NULL,
  expected_lead_time_days INTEGER NOT NULL,
  unit_cost_inr NUMERIC(12,2) NOT NULL,
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ops_metrics_snapshots (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  period TEXT NOT NULL,
  efficiency_score INTEGER NOT NULL,
  sprint_velocity INTEGER NOT NULL,
  workforce_readiness_pct INTEGER NOT NULL,
  sla_compliance_pct INTEGER NOT NULL,
  revenue_impact_lakhs NUMERIC(10,2) NOT NULL
);

CREATE TABLE IF NOT EXISTS automation_workflows (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT true,
  nodes JSONB NOT NULL,
  edges JSONB NOT NULL,
  last_run_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS workflow_runs (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  workflow_id TEXT NOT NULL REFERENCES automation_workflows(id) ON DELETE CASCADE,
  triggered_by TEXT NOT NULL,
  status TEXT NOT NULL,
  node_traces JSONB NOT NULL,
  side_effects JSONB NOT NULL,
  executed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 5. CAMPUS <-> INDUSTRY BRIDGE
-- ============================================================================
CREATE TABLE IF NOT EXISTS industry_bounties (
  id TEXT PRIMARY KEY,
  industry_tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  domain TEXT NOT NULL,
  problem_brief TEXT NOT NULL,
  rubric_criteria JSONB NOT NULL,
  reward_inr INTEGER NOT NULL,
  skill_id TEXT NOT NULL REFERENCES skill_taxonomy(id),
  fast_track_drive_id TEXT,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bounty_submissions (
  id TEXT PRIMARY KEY,
  bounty_id TEXT NOT NULL REFERENCES industry_bounties(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  student_tenant_id TEXT NOT NULL REFERENCES tenants(id),
  solution_summary TEXT NOT NULL,
  repo_or_artifact_url TEXT NOT NULL,
  rubric_score INTEGER,
  status TEXT NOT NULL DEFAULT 'submitted',
  reviewer_note TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS placement_drives (
  id TEXT PRIMARY KEY,
  college_tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  industry_tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  role_title TEXT NOT NULL,
  package_lpa NUMERIC(6,2) NOT NULL,
  drive_date DATE NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  venue_id TEXT NOT NULL REFERENCES campus_resources(id),
  active_rule_version_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'upcoming'
);

CREATE TABLE IF NOT EXISTS eligibility_rule_versions (
  id TEXT PRIMARY KEY,
  drive_id TEXT NOT NULL REFERENCES placement_drives(id) ON DELETE CASCADE,
  version TEXT NOT NULL,
  published_by TEXT NOT NULL,
  predicates JSONB NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS drive_applications (
  id TEXT PRIMARY KEY,
  drive_id TEXT NOT NULL REFERENCES placement_drives(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'applied',
  fast_tracked_from_bounty BOOLEAN NOT NULL DEFAULT false,
  eligibility_snapshot JSONB NOT NULL,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS eligibility_appeals (
  id TEXT PRIMARY KEY,
  drive_id TEXT NOT NULL REFERENCES placement_drives(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  rule_version_id TEXT NOT NULL REFERENCES eligibility_rule_versions(id),
  reason TEXT NOT NULL,
  supporting_evidence_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  reviewer_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 6. MOCK DRIVES & LEARNING
-- ============================================================================
CREATE TABLE IF NOT EXISTS mock_question_bank (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  round TEXT NOT NULL CHECK (round IN ('aptitude', 'coding', 'interview')),
  domain TEXT NOT NULL,
  prompt TEXT NOT NULL,
  options JSONB,
  correct_option_index INTEGER,
  starter_code TEXT,
  test_cases JSONB,
  difficulty TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mock_drive_attempts (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_role TEXT NOT NULL,
  aptitude_score INTEGER NOT NULL,
  coding_score INTEGER NOT NULL,
  interview_score INTEGER NOT NULL,
  overall_score INTEGER NOT NULL,
  diagnostic_summary TEXT NOT NULL,
  recommended_bounty_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS learning_paths (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  target_role TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS learning_tasks (
  id TEXT PRIMARY KEY,
  path_id TEXT NOT NULL REFERENCES learning_paths(id) ON DELETE CASCADE,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  skill_id TEXT NOT NULL REFERENCES skill_taxonomy(id),
  status TEXT NOT NULL DEFAULT 'todo'
);

-- ============================================================================
-- 7. AGENTS, PRIVACY & TAMPER-EVIDENT AUDIT
-- ============================================================================
CREATE TABLE IF NOT EXISTS agent_proposals (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  agent_type TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  confidence NUMERIC(4,2) NOT NULL,
  reason_codes JSONB NOT NULL,
  affected_entity_ids JSONB NOT NULL,
  recommended_action TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_human_review' CHECK (status IN ('pending_human_review', 'approved', 'overridden')),
  reviewed_by TEXT,
  review_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS outreach_campaigns (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  recipient_company TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  delivery_mode TEXT NOT NULL,
  status TEXT NOT NULL,
  reply_snippet TEXT,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS consent_records (
  id TEXT PRIMARY KEY,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  purpose_key TEXT NOT NULL,
  purpose_title TEXT NOT NULL,
  notice_text TEXT NOT NULL,
  granted BOOLEAN NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_log (
  id TEXT PRIMARY KEY,
  seq BIGINT NOT NULL,
  tenant_id TEXT NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  actor_id TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  payload JSONB NOT NULL,
  prev_hash TEXT NOT NULL,
  entry_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Append-Only Tamper Guard on audit_log
CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'OrbitBridge Security Violation: audit_log is strictly append-only (UPDATE and DELETE are blocked).';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_audit_log_no_update ON audit_log;
CREATE TRIGGER trg_audit_log_no_update
  BEFORE UPDATE OR DELETE ON audit_log
  FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_mutation();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) HELPERS & POLICIES
-- ============================================================================
CREATE OR REPLACE FUNCTION current_user_tenant_ids()
RETURNS SETOF TEXT AS $$
  SELECT tm.tenant_id
  FROM tenant_memberships tm
  JOIN profiles p ON p.id = tm.profile_id
  WHERE p.auth_user_id = auth.uid()
$$ LANGUAGE sql STABLE SECURITY DEFINER;

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE student_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE skill_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE code_defense_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE campus_resources ENABLE ROW LEVEL SECURITY;
ALTER TABLE campus_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE resource_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE helpdesk_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ops_metrics_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE automation_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE workflow_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE industry_bounties ENABLE ROW LEVEL SECURITY;
ALTER TABLE bounty_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE placement_drives ENABLE ROW LEVEL SECURITY;
ALTER TABLE eligibility_rule_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE drive_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE eligibility_appeals ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_question_bank ENABLE ROW LEVEL SECURITY;
ALTER TABLE mock_drive_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE learning_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE outreach_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE consent_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Tenant-scoped policies
CREATE POLICY tenant_read ON tenants FOR SELECT USING (id IN (SELECT current_user_tenant_ids()));
CREATE POLICY profile_tenant_or_public ON profiles FOR SELECT USING (
  tenant_id IN (SELECT current_user_tenant_ids()) OR is_public_passport = true
);
CREATE POLICY memberships_tenant ON tenant_memberships FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY student_skills_tenant ON student_skills FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY skill_evidence_tenant ON skill_evidence FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY code_defense_tenant ON code_defense_sessions FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY campus_resources_tenant ON campus_resources FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY campus_events_tenant ON campus_events FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY event_reg_tenant ON event_registrations FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY bookings_tenant ON resource_bookings FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY helpdesk_tenant ON helpdesk_tickets FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY academics_tenant ON academic_submissions FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY inventory_tenant ON inventory_assets FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY ops_metrics_tenant ON ops_metrics_snapshots FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY workflows_tenant ON automation_workflows FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY workflow_runs_tenant ON workflow_runs FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY bounties_cross_ecosystem_read ON industry_bounties FOR SELECT USING (true);
CREATE POLICY bounties_industry_write ON industry_bounties FOR INSERT WITH CHECK (industry_tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY bounty_submissions_tenant ON bounty_submissions FOR ALL USING (
  student_tenant_id IN (SELECT current_user_tenant_ids())
  OR bounty_id IN (SELECT id FROM industry_bounties WHERE industry_tenant_id IN (SELECT current_user_tenant_ids()))
);
CREATE POLICY drives_tenant ON placement_drives FOR ALL USING (
  college_tenant_id IN (SELECT current_user_tenant_ids())
  OR industry_tenant_id IN (SELECT current_user_tenant_ids())
);
CREATE POLICY rules_tenant ON eligibility_rule_versions FOR SELECT USING (true);
CREATE POLICY applications_tenant ON drive_applications FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY appeals_tenant ON eligibility_appeals FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY mock_q_tenant ON mock_question_bank FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY mock_attempts_tenant ON mock_drive_attempts FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY learning_paths_tenant ON learning_paths FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY learning_tasks_tenant ON learning_tasks FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY agent_proposals_tenant ON agent_proposals FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY outreach_tenant ON outreach_campaigns FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY consent_tenant ON consent_records FOR ALL USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY audit_log_tenant_select ON audit_log FOR SELECT USING (tenant_id IN (SELECT current_user_tenant_ids()));
CREATE POLICY audit_log_tenant_insert ON audit_log FOR INSERT WITH CHECK (tenant_id IN (SELECT current_user_tenant_ids()));
