-- OrbitBridge Demo Seed Data (Dual-College + 4-Industry Ecosystem)
-- Run AFTER supabase/migrations/001_initial_schema.sql

INSERT INTO tenants (id, name, slug, type, tier, sector, location) VALUES
  ('tenant-apex', 'Apex Institute of Technology', 'apex-tech', 'college', 'Tier-1', 'Engineering & Sciences', 'Bengaluru, IN'),
  ('tenant-horizon', 'Horizon University', 'horizon-uni', 'college', 'Tier-2', 'Multidisciplinary University', 'Pune, IN'),
  ('tenant-nexus', 'Nexus Cloud Systems', 'nexus-cloud', 'industry', 'Enterprise', 'Cloud & Distributed AI', 'Bengaluru, IN'),
  ('tenant-fingrid', 'FinGrid Analytics', 'fingrid', 'industry', 'Enterprise', 'FinTech & Risk Intelligence', 'Mumbai, IN'),
  ('tenant-aeroforge', 'AeroForge Manufacturing', 'aeroforge', 'industry', 'Enterprise', 'Aerospace & Robotics Manufacturing', 'Hyderabad, IN'),
  ('tenant-mednova', 'MedNova Labs', 'mednova', 'industry', 'Mid-Market', 'Biotech & Diagnostics', 'Chennai, IN')
ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (id, tenant_id, role, full_name, handle, email, branch, batch_year, cgpa, backlogs, gender, category, college_tier, github_username, target_role, is_public_passport) VALUES
  ('adm-kavita', 'tenant-apex', 'tp_officer', 'Dr. Kavita Rao', 'kavita-rao', 'kavita.rao@apextech.edu', NULL, NULL, NULL, 0, 'Female', 'General', 'Tier-1', NULL, 'Dean & T&P Director', false),
  ('adm-vikram', 'tenant-horizon', 'tp_officer', 'Prof. Vikram Menon', 'vikram-menon', 'vikram.menon@horizonuni.edu', NULL, NULL, NULL, 0, 'Male', 'General', 'Tier-2', NULL, 'Placement Head', false),
  ('ind-rohan', 'tenant-nexus', 'industry_admin', 'Rohan Mehta', 'rohan-mehta', 'rohan@nexuscloud.io', NULL, NULL, NULL, 0, 'Male', 'General', NULL, NULL, 'VP Engineering & Ops', false),
  ('ind-ananya', 'tenant-aeroforge', 'industry_admin', 'Ananya Iyer', 'ananya-iyer', 'ananya@aeroforge.in', NULL, NULL, NULL, 0, 'Female', 'General', NULL, NULL, 'Head of Manufacturing Ops', false),
  ('stu-aarav', 'tenant-apex', 'student', 'Aarav Sharma', 'aarav-sharma', 'aarav-sharma@apextech.edu', 'CSE', 2027, 8.74, 0, 'Male', 'General', 'Tier-1', 'vercel', 'Full-Stack Cloud Engineer', true),
  ('stu-meera', 'tenant-apex', 'student', 'Meera Nair', 'meera-nair', 'meera-nair@apextech.edu', 'Mechanical', 2027, 8.92, 0, 'Female', 'General', 'Tier-1', NULL, 'Robotics & Mechatronics Engineer', true),
  ('stu-priya', 'tenant-apex', 'student', 'Priya Deshmukh', 'priya-deshmukh', 'priya-deshmukh@apextech.edu', 'CSE', 2027, 9.10, 0, 'Female', 'OBC', 'Tier-1', 'torvalds', 'Backend & Security Engineer', true),
  ('stu-dev', 'tenant-apex', 'student', 'Devansh Kulkarni', 'devansh-kulkarni', 'devansh-kulkarni@apextech.edu', 'ECE', 2027, 7.45, 0, 'Male', 'EWS', 'Tier-1', NULL, 'Embedded Systems Engineer', true),
  ('stu-sana', 'tenant-apex', 'student', 'Sana Sheikh', 'sana-sheikh', 'sana-sheikh@apextech.edu', 'Biotech', 2027, 8.35, 0, 'Female', 'General', 'Tier-1', NULL, 'Bioprocess & Ops Analyst', true),
  ('stu-kabir', 'tenant-apex', 'student', 'Kabir Verma', 'kabir-verma', 'kabir-verma@apextech.edu', 'CSE', 2027, 7.10, 1, 'Male', 'SC/ST', 'Tier-1', NULL, 'Data & Analytics Engineer', true),
  ('stu-hor-1', 'tenant-horizon', 'student', 'Raghavendra Rao', 'raghavendra-rao', 'raghavendra-rao@horizonuni.edu', 'CSE', 2027, 8.40, 0, 'Male', 'General', 'Tier-2', NULL, 'CSE Engineer', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO tenant_memberships (id, profile_id, tenant_id, role) VALUES
  ('tm-1', 'adm-kavita', 'tenant-apex', 'tp_officer'),
  ('tm-2', 'adm-vikram', 'tenant-horizon', 'tp_officer'),
  ('tm-3', 'ind-rohan', 'tenant-nexus', 'industry_admin'),
  ('tm-4', 'ind-ananya', 'tenant-aeroforge', 'industry_admin'),
  ('tm-5', 'stu-aarav', 'tenant-apex', 'student'),
  ('tm-6', 'stu-meera', 'tenant-apex', 'student'),
  ('tm-7', 'stu-priya', 'tenant-apex', 'student'),
  ('tm-8', 'stu-dev', 'tenant-apex', 'student'),
  ('tm-9', 'stu-sana', 'tenant-apex', 'student'),
  ('tm-10', 'stu-kabir', 'tenant-apex', 'student'),
  ('tm-11', 'stu-hor-1', 'tenant-horizon', 'student')
ON CONFLICT (id) DO NOTHING;

INSERT INTO skill_taxonomy (id, name, domain, esco_uri, onet_code, nsqf_level, prerequisites) VALUES
  ('sk-ts', 'TypeScript & Node.js', 'CS', 'http://data.europa.eu/esco/skill/ts-node', '15-1252.00', 6, '[]'::jsonb),
  ('sk-react', 'React & Next.js Systems', 'CS', 'http://data.europa.eu/esco/skill/react-next', '15-1254.00', 6, '["sk-ts"]'::jsonb),
  ('sk-sql', 'PostgreSQL & Query Tuning', 'Data', 'http://data.europa.eu/esco/skill/postgres', '15-1242.00', 6, '[]'::jsonb),
  ('sk-docker', 'Docker & Cloud DevOps', 'CS', 'http://data.europa.eu/esco/skill/devops', '15-1244.00', 7, '["sk-ts"]'::jsonb),
  ('sk-py', 'Python & ML Pipelines', 'Data', 'http://data.europa.eu/esco/skill/python-ml', '15-2051.00', 6, '[]'::jsonb),
  ('sk-cad', 'SolidWorks & FEA CAD Design', 'Mechanical', 'http://data.europa.eu/esco/skill/cad-fea', '17-2141.00', 6, '[]'::jsonb),
  ('sk-ros', 'Embedded Firmware & ROS2', 'ECE', 'http://data.europa.eu/esco/skill/ros2', '17-2071.00', 7, '[]'::jsonb),
  ('sk-vlsi', 'Verilog RTL & FPGA Verification', 'ECE', 'http://data.europa.eu/esco/skill/vlsi', '17-2072.00', 6, '[]'::jsonb),
  ('sk-plc', 'Industrial PLC & SCADA Ops', 'Mechanical', 'http://data.europa.eu/esco/skill/plc', '17-3024.00', 6, '["sk-cad"]'::jsonb),
  ('sk-bio', 'Bioprocess Assay & HPLC QA', 'Biotech', 'http://data.europa.eu/esco/skill/bioprocess', '19-1021.00', 6, '[]'::jsonb),
  ('sk-scm', 'Supply Chain & Inventory Forecasting', 'Business', 'http://data.europa.eu/esco/skill/scm-ops', '13-1081.00', 6, '["sk-sql"]'::jsonb),
  ('sk-fin', 'Financial Risk Modeling', 'Business', 'http://data.europa.eu/esco/skill/fin-risk', '13-2051.00', 6, '["sk-py"]'::jsonb),
  ('sk-sec', 'AppSec & Multi-Tenant RLS', 'CS', 'http://data.europa.eu/esco/skill/appsec', '15-1212.00', 7, '["sk-sql"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO campus_resources (id, tenant_id, name, kind, capacity, equipment) VALUES
  ('res-aud', 'tenant-apex', 'Ramanujan Main Auditorium', 'Auditorium', 320, '["4K Projection","Livestream Rig"]'::jsonb),
  ('res-gpu', 'tenant-apex', 'NVIDIA A100 AI & GPU Lab', 'GPU Lab', 48, '["8x A100 Cluster","Ubuntu Workstations"]'::jsonb),
  ('res-rob', 'tenant-apex', 'Mechatronics & Robotics Bay', 'Robotics Lab', 36, '["6-DOF Arms","SolidWorks Nodes"]'::jsonb),
  ('res-sem', 'tenant-apex', 'Placement Seminar Room B2', 'Seminar Hall', 80, '["Smartboard","Interview Pods"]'::jsonb),
  ('res-hor-aud', 'tenant-horizon', 'Horizon Innovation Hall', 'Auditorium', 250, '["PA System","Projector"]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO inventory_assets (id, tenant_id, sku, name, category, supplier, current_stock, reorder_point, daily_burn_rate, lead_time_days, expected_lead_time_days, unit_cost_inr, status) VALUES
  ('inv-1', 'tenant-nexus', 'NX-GPU-H100-NODE', 'H100 Inference Cluster Node Kits', 'Cloud Compute', 'VoltEdge Systems', 14, 20, 2.20, 11, 5, 48500, 'critical'),
  ('inv-2', 'tenant-nexus', 'NX-NVME-4TB-ENT', 'Enterprise Gen5 NVMe Telemetry Drives', 'Cloud Compute', 'Kinetix Storage', 68, 30, 1.50, 4, 4, 18500, 'healthy'),
  ('inv-4', 'tenant-aeroforge', 'AF-TI6AL4V-BILLET', 'Aerospace Ti-6Al-4V CNC Billets', 'Robotics Hardware', 'Deccan Alloys', 9, 18, 1.40, 9, 5, 32000, 'critical')
ON CONFLICT (id) DO NOTHING;

INSERT INTO student_roadmap_progress (student_id, tenant_id, active_track_id, streak_days, node_statuses, node_notes) VALUES
  ('stu-aarav', 'tenant-apex', 'backend', 6, '{"be-http":"completed","be-docker":"in_progress"}'::jsonb, '{"be-http":"Reviewed RFC 9110 idempotent PUT/DELETE & webhook retry keys."}'::jsonb),
  ('stu-meera', 'tenant-apex', 'mechanical-cad', 9, '{"mc-ros":"in_progress"}'::jsonb, '{"mc-cad":"Achieved 26.4% mass reduction on UAV alloy bracket FEA."}'::jsonb)
ON CONFLICT (student_id) DO NOTHING;

INSERT INTO industry_targets (id, industry_tenant_id, title, category, current_value, target_value, unit, quarter) VALUES
  ('itgt-1', 'tenant-nexus', 'Backend & Cloud Engineers Hired (Q4)', 'Hiring', 6, 10, 'hires', 'Q4 2026'),
  ('itgt-2', 'tenant-nexus', 'Average Time-to-Shortlist', 'Operations', 4.1, 5.0, 'days', 'Q4 2026'),
  ('itgt-3', 'tenant-nexus', 'Micro-Bounty to Offer Conversion', 'Bounties', 38, 30, '%', 'Q4 2026'),
  ('itgt-4', 'tenant-aeroforge', 'CAD & Mechatronics Engineers Shortlisted', 'Hiring', 4, 6, 'hires', 'Q4 2026')
ON CONFLICT (id) DO NOTHING;

INSERT INTO hiring_tactics (id, industry_tenant_id, role_title, sourcing_tactic, must_verify_signals, interview_stages, red_flags, green_flags, offer_positioning) VALUES
  ('tac-1', 'tenant-nexus', 'Associate Cloud & Full-Stack Engineer', 'Prioritize Code-Defended TypeScript/PostgreSQL candidates + Webhook Retry Micro-Bounty top finishers.', '["AI Code Defense >= 80%","Verified PostgreSQL & Query Tuning"]'::jsonb, '["15m Proof Walkthrough","45m Live Debugging & Schema Tuning"]'::jsonb, '["Boilerplate repos without commit coherence"]'::jsonb, '["Quantified p95/p99 query latency improvements"]'::jsonb, '14.5 LPA + direct ownership of multi-tenant billing telemetry'),
  ('tac-2', 'tenant-aeroforge', 'Mechatronics & CAD Systems Engineer', 'Source directly from Mechanical/ECE CAD portfolio proofs and UAV Topology Optimization Micro-Bounties.', '["Verified SolidWorks & FEA CAD Design","Factor of Safety >= 2.0"]'::jsonb, '["20m CAD Mesh & Tolerance Defense","40m Actuator & BOM Selection"]'::jsonb, '["Unconverged FEA meshes"]'::jsonb, '["Weight reduction > 20% with DFM notes"]'::jsonb, '12.0 LPA + full robotics bay R&D rotation')
ON CONFLICT (id) DO NOTHING;

INSERT INTO hirer_notes (id, industry_tenant_id, author_id, student_id, tag, ratings, note) VALUES
  ('hn-1', 'tenant-nexus', 'ind-rohan', 'stu-aarav', 'Strong Hire', '{"problemSolving":5,"codeOwnership":5,"domainFit":4,"communication":4}'::jsonb, 'Scored 91% in Code Defense on TypeScript tenant guard and submitted clean token-bucket retry bounty.'),
  ('hn-2', 'tenant-nexus', 'ind-rohan', 'stu-priya', 'Fast-Track Offer', '{"problemSolving":5,"codeOwnership":5,"domainFit":5,"communication":5}'::jsonb, 'Verified AppSec + Postgres RLS + Docker proofs. Strongest security architecture fit in Apex cohort.'),
  ('hn-3', 'tenant-aeroforge', 'ind-ananya', 'stu-meera', 'Fast-Track Offer', '{"problemSolving":5,"codeOwnership":5,"domainFit":5,"communication":5}'::jsonb, 'AeroForge UAV bracket bounty winner (26.4% mass cut, 2.3x FoS). Ready for immediate offer.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO campus_targets (id, tenant_id, branch, target_placement_pct, current_placed_pct, target_verified_pct, season) VALUES
  ('ctgt-1', 'tenant-apex', 'CSE', 92, 78, 95, '2026-27'),
  ('ctgt-2', 'tenant-apex', 'ECE', 85, 68, 88, '2026-27'),
  ('ctgt-3', 'tenant-apex', 'Mechanical', 80, 64, 85, '2026-27'),
  ('ctgt-4', 'tenant-apex', 'Biotech', 75, 60, 80, '2026-27'),
  ('ctgt-5', 'tenant-horizon', 'CSE', 88, 72, 90, '2026-27')
ON CONFLICT (id) DO NOTHING;

INSERT INTO recruiter_crm_notes (id, tenant_id, company_name, contact_name, status, last_outreach_date, next_action, note) VALUES
  ('crm-1', 'tenant-apex', 'Nexus Cloud Systems', 'Rohan Mehta (VP Eng)', 'Confirmed', '2026-12-04', 'Confirm Ramanujan Auditorium AV setup by Dec 14', 'Fast-tracking Code-Defended & Webhook Micro-Bounty finalists; 14.5 LPA package.'),
  ('crm-2', 'tenant-apex', 'AeroForge Manufacturing', 'Ananya Iyer (Head of Ops)', 'Confirmed', '2026-12-05', 'Send Mechanical & ECE CAD portfolio shortlist', 'Very impressed by Meera Nair FEA bounty submission.'),
  ('crm-3', 'tenant-apex', 'FinGrid Analytics', 'Siddharth Kulkarni (Talent Lead)', 'Follow-up Due', '2026-12-01', 'Share Four-Fifths v1.2 rule simulation & SQL cohort', 'Requested 15+ PostgreSQL-verified candidates ahead of Dec 20 drive.')
ON CONFLICT (id) DO NOTHING;
