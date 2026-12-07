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
