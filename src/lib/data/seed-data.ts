import { appendAuditEntry } from "@/lib/engines/audit-chain";
import type {
  AcademicSubmission,
  AgentProposal,
  AuditLogEntry,
  AutomationWorkflow,
  BountySubmission,
  CampusEvent,
  CampusResource,
  CampusTarget,
  CodeDefenseSession,
  ConsentRecord,
  DriveApplication,
  EligibilityAppeal,
  EligibilityRuleVersion,
  HelpdeskTicket,
  HirerNote,
  HiringTactic,
  IndustryBounty,
  IndustryTarget,
  InventoryAsset,
  MockDriveAttempt,
  MockQuestion,
  OpsMetricsSnapshot,
  OutreachCampaign,
  PlacementDrive,
  Profile,
  RecruiterCrmNote,
  ResourceBooking,
  SkillEvidence,
  SkillTaxonomyItem,
  StudentRoadmapProgress,
  StudentSkill,
  Tenant,
  WorkflowRunLog,
} from "@/lib/engines/types";

export interface DemoPersona {
  id: string;
  label: string;
  subtitle: string;
  profileId: string;
  tenantId: string;
  role: Profile["role"];
  landingHref: string;
}

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    id: "persona-student-cs",
    label: "Aarav Sharma (Student · CS)",
    subtitle: "Apex Institute of Technology · Full-Stack & Cloud",
    profileId: "stu-aarav",
    tenantId: "tenant-apex",
    role: "student",
    landingHref: "/student",
  },
  {
    id: "persona-student-noncs",
    label: "Meera Nair (Student · Mech/CAD)",
    subtitle: "Apex Institute of Technology · Non-CS Robotics & CAD Proof",
    profileId: "stu-meera",
    tenantId: "tenant-apex",
    role: "student",
    landingHref: "/student",
  },
  {
    id: "persona-admin-apex",
    label: "Dr. Kavita Rao (Campus & T&P Admin)",
    subtitle: "Apex Institute of Technology · Digital Twin & Governance",
    profileId: "adm-kavita",
    tenantId: "tenant-apex",
    role: "tp_officer",
    landingHref: "/admin",
  },
  {
    id: "persona-admin-horizon",
    label: "Prof. Vikram Menon (Horizon Admin)",
    subtitle: "Horizon University · Isolated Tenant B",
    profileId: "adm-vikram",
    tenantId: "tenant-horizon",
    role: "tp_officer",
    landingHref: "/admin",
  },
  {
    id: "persona-industry-nexus",
    label: "Rohan Mehta (Industry Ops · Nexus)",
    subtitle: "Nexus Cloud Systems · Cloud Ops & Verified Hiring",
    profileId: "ind-rohan",
    tenantId: "tenant-nexus",
    role: "industry_admin",
    landingHref: "/industry",
  },
  {
    id: "persona-industry-aeroforge",
    label: "Ananya Iyer (Industry Ops · AeroForge)",
    subtitle: "AeroForge Manufacturing · Supply Chain & CAD Bounties",
    profileId: "ind-ananya",
    tenantId: "tenant-aeroforge",
    role: "industry_admin",
    landingHref: "/industry",
  },
];

export interface OrbitBridgeStoreState {
  tenants: Tenant[];
  profiles: Profile[];
  skillTaxonomy: SkillTaxonomyItem[];
  studentSkills: StudentSkill[];
  skillEvidence: SkillEvidence[];
  codeDefenseSessions: CodeDefenseSession[];
  campusResources: CampusResource[];
  campusEvents: CampusEvent[];
  resourceBookings: ResourceBooking[];
  helpdeskTickets: HelpdeskTicket[];
  academicSubmissions: AcademicSubmission[];
  inventoryAssets: InventoryAsset[];
  opsMetrics: OpsMetricsSnapshot[];
  workflows: AutomationWorkflow[];
  workflowRuns: WorkflowRunLog[];
  bounties: IndustryBounty[];
  bountySubmissions: BountySubmission[];
  drives: PlacementDrive[];
  ruleVersions: EligibilityRuleVersion[];
  driveApplications: DriveApplication[];
  appeals: EligibilityAppeal[];
  mockQuestions: MockQuestion[];
  mockAttempts: MockDriveAttempt[];
  agentProposals: AgentProposal[];
  outreachCampaigns: OutreachCampaign[];
  consentRecords: ConsentRecord[];
  auditLog: AuditLogEntry[];
  roadmapProgress: StudentRoadmapProgress[];
  industryTargets: IndustryTarget[];
  hiringTactics: HiringTactic[];
  hirerNotes: HirerNote[];
  campusTargets: CampusTarget[];
  recruiterCrmNotes: RecruiterCrmNote[];
}

export function createInitialSeedState(): OrbitBridgeStoreState {
  const tenants: Tenant[] = [
    {
      id: "tenant-apex",
      name: "Apex Institute of Technology",
      slug: "apex-tech",
      type: "college",
      tier: "Tier-1",
      sector: "Engineering & Sciences",
      location: "Bengaluru, IN",
    },
    {
      id: "tenant-horizon",
      name: "Horizon University",
      slug: "horizon-uni",
      type: "college",
      tier: "Tier-2",
      sector: "Multidisciplinary University",
      location: "Pune, IN",
    },
    {
      id: "tenant-nexus",
      name: "Nexus Cloud Systems",
      slug: "nexus-cloud",
      type: "industry",
      tier: "Enterprise",
      sector: "Cloud & Distributed AI",
      location: "Bengaluru, IN",
    },
    {
      id: "tenant-fingrid",
      name: "FinGrid Analytics",
      slug: "fingrid",
      type: "industry",
      tier: "Enterprise",
      sector: "FinTech & Risk Intelligence",
      location: "Mumbai, IN",
    },
    {
      id: "tenant-aeroforge",
      name: "AeroForge Manufacturing",
      slug: "aeroforge",
      type: "industry",
      tier: "Enterprise",
      sector: "Aerospace & Robotics Manufacturing",
      location: "Hyderabad, IN",
    },
    {
      id: "tenant-mednova",
      name: "MedNova Labs",
      slug: "mednova",
      type: "industry",
      tier: "Mid-Market",
      sector: "Biotech & Diagnostics",
      location: "Chennai, IN",
    },
  ];

  const skillTaxonomy: SkillTaxonomyItem[] = [
    { id: "sk-ts", name: "TypeScript & Node.js", domain: "CS", escoUri: "http://data.europa.eu/esco/skill/ts-node", onetCode: "15-1252.00", nsqfLevel: 6, prerequisites: [] },
    { id: "sk-react", name: "React & Next.js Systems", domain: "CS", escoUri: "http://data.europa.eu/esco/skill/react-next", onetCode: "15-1254.00", nsqfLevel: 6, prerequisites: ["sk-ts"] },
    { id: "sk-sql", name: "PostgreSQL & Query Tuning", domain: "Data", escoUri: "http://data.europa.eu/esco/skill/postgres", onetCode: "15-1242.00", nsqfLevel: 6, prerequisites: [] },
    { id: "sk-docker", name: "Docker & Cloud DevOps", domain: "CS", escoUri: "http://data.europa.eu/esco/skill/devops", onetCode: "15-1244.00", nsqfLevel: 7, prerequisites: ["sk-ts"] },
    { id: "sk-py", name: "Python & ML Pipelines", domain: "Data", escoUri: "http://data.europa.eu/esco/skill/python-ml", onetCode: "15-2051.00", nsqfLevel: 6, prerequisites: [] },
    { id: "sk-sys", name: "Distributed Systems Architecture", domain: "CS", escoUri: "http://data.europa.eu/esco/skill/dist-sys", onetCode: "15-1252.00", nsqfLevel: 7, prerequisites: ["sk-ts", "sk-sql"] },
    { id: "sk-cad", name: "SolidWorks & FEA CAD Design", domain: "Mechanical", escoUri: "http://data.europa.eu/esco/skill/cad-fea", onetCode: "17-2141.00", nsqfLevel: 6, prerequisites: [] },
    { id: "sk-ros", name: "Embedded Firmware & ROS2", domain: "ECE", escoUri: "http://data.europa.eu/esco/skill/ros2", onetCode: "17-2071.00", nsqfLevel: 7, prerequisites: [] },
    { id: "sk-vlsi", name: "Verilog RTL & FPGA Verification", domain: "ECE", escoUri: "http://data.europa.eu/esco/skill/vlsi", onetCode: "17-2072.00", nsqfLevel: 6, prerequisites: [] },
    { id: "sk-plc", name: "Industrial PLC & SCADA Ops", domain: "Mechanical", escoUri: "http://data.europa.eu/esco/skill/plc", onetCode: "17-3024.00", nsqfLevel: 6, prerequisites: ["sk-cad"] },
    { id: "sk-bio", name: "Bioprocess Assay & HPLC QA", domain: "Biotech", escoUri: "http://data.europa.eu/esco/skill/bioprocess", onetCode: "19-1021.00", nsqfLevel: 6, prerequisites: [] },
    { id: "sk-scm", name: "Supply Chain & Inventory Forecasting", domain: "Business", escoUri: "http://data.europa.eu/esco/skill/scm-ops", onetCode: "13-1081.00", nsqfLevel: 6, prerequisites: ["sk-sql"] },
    { id: "sk-fin", name: "Financial Risk Modeling", domain: "Business", escoUri: "http://data.europa.eu/esco/skill/fin-risk", onetCode: "13-2051.00", nsqfLevel: 6, prerequisites: ["sk-py"] },
    { id: "sk-sec", name: "AppSec & Multi-Tenant RLS", domain: "CS", escoUri: "http://data.europa.eu/esco/skill/appsec", onetCode: "15-1212.00", nsqfLevel: 7, prerequisites: ["sk-sql"] },
  ];

  // Primary Demo Profiles + 30+ diverse multi-tenant students
  const apexStudentsSeed: Array<{
    id: string;
    name: string;
    handle: string;
    branch: string;
    cgpa: number;
    backlogs: number;
    gender: "Female" | "Male" | "Non-Binary";
    category: "General" | "OBC" | "SC/ST" | "EWS";
    github?: string;
    targetRole: string;
    skills: Array<{ skillId: string; status: StudentSkill["status"]; prof: number; defended?: boolean }>;
  }> = [
    {
      id: "stu-aarav",
      name: "Aarav Sharma",
      handle: "aarav-sharma",
      branch: "CSE",
      cgpa: 8.74,
      backlogs: 0,
      gender: "Male",
      category: "General",
      github: "vercel",
      targetRole: "Full-Stack Cloud Engineer",
      skills: [
        { skillId: "sk-ts", status: "verified", prof: 91, defended: true },
        { skillId: "sk-react", status: "verified", prof: 88, defended: true },
        { skillId: "sk-sql", status: "verified", prof: 84, defended: false },
        { skillId: "sk-docker", status: "evidence_linked", prof: 72, defended: false },
        { skillId: "sk-sys", status: "observed", prof: 64, defended: false },
      ],
    },
    {
      id: "stu-meera",
      name: "Meera Nair",
      handle: "meera-nair",
      branch: "Mechanical",
      cgpa: 8.92,
      backlogs: 0,
      gender: "Female",
      category: "General",
      targetRole: "Robotics & Mechatronics Engineer",
      skills: [
        { skillId: "sk-cad", status: "verified", prof: 94, defended: true },
        { skillId: "sk-plc", status: "verified", prof: 86, defended: false },
        { skillId: "sk-ros", status: "evidence_linked", prof: 78, defended: false },
        { skillId: "sk-scm", status: "observed", prof: 71, defended: false },
      ],
    },
    {
      id: "stu-priya",
      name: "Priya Deshmukh",
      handle: "priya-deshmukh",
      branch: "CSE",
      cgpa: 9.1,
      backlogs: 0,
      gender: "Female",
      category: "OBC",
      github: "torvalds",
      targetRole: "Backend & Security Engineer",
      skills: [
        { skillId: "sk-ts", status: "verified", prof: 89, defended: true },
        { skillId: "sk-sql", status: "verified", prof: 92, defended: true },
        { skillId: "sk-sec", status: "verified", prof: 87, defended: true },
        { skillId: "sk-docker", status: "verified", prof: 83, defended: false },
      ],
    },
    {
      id: "stu-dev",
      name: "Devansh Kulkarni",
      handle: "devansh-kulkarni",
      branch: "ECE",
      cgpa: 7.45,
      backlogs: 0,
      gender: "Male",
      category: "EWS",
      targetRole: "Embedded Systems Engineer",
      skills: [
        { skillId: "sk-vlsi", status: "verified", prof: 85, defended: true },
        { skillId: "sk-ros", status: "verified", prof: 82, defended: false },
        { skillId: "sk-py", status: "claimed", prof: 58, defended: false },
      ],
    },
    {
      id: "stu-sana",
      name: "Sana Sheikh",
      handle: "sana-sheikh",
      branch: "Biotech",
      cgpa: 8.35,
      backlogs: 0,
      gender: "Female",
      category: "General",
      targetRole: "Bioprocess & Ops Analyst",
      skills: [
        { skillId: "sk-bio", status: "verified", prof: 90, defended: true },
        { skillId: "sk-py", status: "verified", prof: 79, defended: false },
        { skillId: "sk-scm", status: "evidence_linked", prof: 76, defended: false },
      ],
    },
    {
      id: "stu-kabir",
      name: "Kabir Verma",
      handle: "kabir-verma",
      branch: "CSE",
      cgpa: 7.1,
      backlogs: 1,
      gender: "Male",
      category: "SC/ST",
      targetRole: "Data & Analytics Engineer",
      skills: [
        { skillId: "sk-py", status: "verified", prof: 81, defended: false },
        { skillId: "sk-sql", status: "observed", prof: 66, defended: false },
      ],
    },
  ];

  // Generate 20 more realistic Apex students + 8 Horizon students so Fairness Simulator & Cohort Grid have 34 students
  const branches = ["CSE", "ECE", "Mechanical", "Biotech", "Business"] as const;
  const genders: Array<"Female" | "Male"> = ["Female", "Male"];
  const categories: Array<"General" | "OBC" | "SC/ST" | "EWS"> = ["General", "OBC", "SC/ST", "EWS"];

  const extraNamesApex = [
    "Ishaan Malhotra", "Neha Bansal", "Riya Kapoor", "Aditya Joshi",
    "Tanvi Rao", "Siddharth Sen", "Anjali Menon", "Harshvardhan Patel",
    "Divya Krishnan", "Pranav Kulkarni", "Kriti Agarwal", "Yash Tiwari",
    "Shruti Saxena", "Nikhil Reddy", "Aisha Khan", "Varun Chopra",
    "Pooja Hegde", "Manav Gupta", "Sneha Chatterjee", "Arjun Bhat",
  ];

  const extraNamesHorizon = [
    "Raghavendra Rao", "Simran Kaur", "Kunal Bhosale", "Nandini Pillai",
    "Omkar Sawant", "Zoya Siddiqui", "Tejaswini Joshi", "Gaurav Mishra",
  ];

  const profiles: Profile[] = [
    {
      id: "adm-kavita",
      tenantId: "tenant-apex",
      role: "tp_officer",
      fullName: "Dr. Kavita Rao",
      handle: "kavita-rao",
      email: "kavita.rao@apextech.edu",
      targetRole: "Dean & T&P Director",
      isPublicPassport: false,
    },
    {
      id: "adm-vikram",
      tenantId: "tenant-horizon",
      role: "tp_officer",
      fullName: "Prof. Vikram Menon",
      handle: "vikram-menon",
      email: "vikram.menon@horizonuni.edu",
      targetRole: "Placement Head",
      isPublicPassport: false,
    },
    {
      id: "ind-rohan",
      tenantId: "tenant-nexus",
      role: "industry_admin",
      fullName: "Rohan Mehta",
      handle: "rohan-mehta",
      email: "rohan@nexuscloud.io",
      targetRole: "VP Engineering & Ops",
      isPublicPassport: false,
    },
    {
      id: "ind-ananya",
      tenantId: "tenant-aeroforge",
      role: "industry_admin",
      fullName: "Ananya Iyer",
      handle: "ananya-iyer",
      email: "ananya@aeroforge.in",
      targetRole: "Head of Manufacturing Ops",
      isPublicPassport: false,
    },
  ];

  const studentSkills: StudentSkill[] = [];
  const skillEvidence: SkillEvidence[] = [];

  const pushStudentWithSkills = (
    tenantId: string,
    tier: "Tier-1" | "Tier-2",
    stu: (typeof apexStudentsSeed)[number]
  ) => {
    profiles.push({
      id: stu.id,
      tenantId,
      role: "student",
      fullName: stu.name,
      handle: stu.handle,
      email: `${stu.handle}@${tenantId === "tenant-apex" ? "apextech.edu" : "horizonuni.edu"}`,
      branch: stu.branch,
      batchYear: 2027,
      cgpa: stu.cgpa,
      backlogs: stu.backlogs,
      gender: stu.gender,
      category: stu.category,
      collegeTier: tier,
      githubUsername: stu.github,
      targetRole: stu.targetRole,
      isMinor: false,
      isPublicPassport: true,
    });

    stu.skills.forEach((s, idx) => {
      const tax = skillTaxonomy.find((t) => t.id === s.skillId)!;
      const evId = `ev-${stu.id}-${s.skillId}`;
      if (s.status !== "claimed") {
        skillEvidence.push({
          id: evId,
          tenantId,
          studentId: stu.id,
          skillId: s.skillId,
          sourceType:
            tax.domain === "Mechanical"
              ? "cad_portfolio"
              : tax.domain === "Biotech"
                ? "academic_lab"
                : s.defended
                  ? "code_defense"
                  : "github_repo",
          title:
            tax.domain === "Mechanical"
              ? `FEA Chassis & CAD Assembly Validation (${tax.name})`
              : tax.domain === "Biotech"
                ? `HPLC Bioprocess Assay Lab Report (${tax.name})`
                : `${tax.name} Production Repository & Verification`,
          description: `Auditable artifact for ${stu.name} verifying ${tax.name} under ESCO ${tax.escoUri}.`,
          proofUrl:
            stu.github
              ? `https://github.com/${stu.github}`
              : `https://orbitbridge.app/artifacts/${evId}`,
          artifactHash: `sha256-${stu.id}-${idx}-9a7f`,
          state: s.status === "verified" ? "verified" : s.status === "expired" ? "expired" : "pending",
          verifiedBy: s.status === "verified" ? "OrbitBridge Verifier Engine" : undefined,
          createdAt: "2026-10-18T10:30:00.000Z",
          expiresAt: "2027-10-18T10:30:00.000Z",
        });
      }

      studentSkills.push({
        id: `ss-${stu.id}-${s.skillId}`,
        tenantId,
        studentId: stu.id,
        skillId: s.skillId,
        skillName: tax.name,
        domain: tax.domain,
        status: s.status,
        proficiency: s.prof,
        defended: Boolean(s.defended),
        lastVerifiedAt: s.status === "verified" ? "2026-11-12T09:00:00.000Z" : undefined,
        expiresAt: s.status === "verified" ? "2027-11-12T09:00:00.000Z" : undefined,
        evidenceIds: s.status === "claimed" ? [] : [evId],
      });
    });
  };

  apexStudentsSeed.forEach((s) => pushStudentWithSkills("tenant-apex", "Tier-1", s));

  extraNamesApex.forEach((name, i) => {
    const branch = branches[i % branches.length];
    const gender = genders[i % 2];
    const category = categories[i % categories.length];
    // Deterministic realistic distribution to exercise Four-Fifths simulator meaningfully
    const cgpa = Number((6.6 + ((i * 7) % 30) * 0.1).toFixed(2));
    const backlogs = i % 7 === 0 ? 1 : 0;
    const primarySkill =
      branch === "CSE"
        ? "sk-ts"
        : branch === "ECE"
          ? "sk-vlsi"
          : branch === "Mechanical"
            ? "sk-cad"
            : branch === "Biotech"
              ? "sk-bio"
              : "sk-fin";
    const secondarySkill = branch === "Mechanical" ? "sk-plc" : "sk-sql";
    const isFemaleLowerVerified = gender === "Female" && i > 10;
    pushStudentWithSkills("tenant-apex", "Tier-1", {
      id: `stu-apex-${i + 7}`,
      name,
      handle: name.toLowerCase().replace(/\s+/g, "-"),
      branch,
      cgpa,
      backlogs,
      gender,
      category,
      targetRole: `${branch} Specialist`,
      skills: [
        {
          skillId: primarySkill,
          status: isFemaleLowerVerified ? "observed" : "verified",
          prof: 74 + (i % 20),
          defended: i % 3 === 0,
        },
        {
          skillId: secondarySkill,
          status: i % 2 === 0 ? "verified" : "evidence_linked",
          prof: 68 + (i % 18),
        },
      ],
    });
  });

  extraNamesHorizon.forEach((name, i) => {
    const branch = branches[i % branches.length];
    const gender = genders[i % 2];
    const category = categories[i % categories.length];
    pushStudentWithSkills("tenant-horizon", "Tier-2", {
      id: `stu-hor-${i + 1}`,
      name,
      handle: name.toLowerCase().replace(/\s+/g, "-"),
      branch,
      cgpa: Number((7.2 + ((i * 5) % 22) * 0.1).toFixed(2)),
      backlogs: 0,
      gender,
      category,
      targetRole: `${branch} Engineer`,
      skills: [
        { skillId: branch === "Mechanical" ? "sk-cad" : "sk-py", status: "verified", prof: 80 + i, defended: i % 2 === 0 },
        { skillId: "sk-sql", status: "verified", prof: 77 + i },
      ],
    });
  });

  // Add an expired skill on Aarav to showcase expiry state transitions
  studentSkills.push({
    id: "ss-stu-aarav-sk-py",
    tenantId: "tenant-apex",
    studentId: "stu-aarav",
    skillId: "sk-py",
    skillName: "Python & ML Pipelines",
    domain: "Data",
    status: "expired",
    proficiency: 76,
    defended: false,
    lastVerifiedAt: "2024-08-01T00:00:00.000Z",
    expiresAt: "2025-08-01T00:00:00.000Z",
    evidenceIds: [],
  });

  const codeDefenseSessions: CodeDefenseSession[] = [
    {
      id: "def-1",
      tenantId: "tenant-apex",
      studentId: "stu-aarav",
      skillId: "sk-ts",
      skillName: "TypeScript & Node.js",
      repoName: "vercel/next.js",
      codeSnippet: `export async function withTenantGuard<T>(tenantId: string, fn: () => Promise<T>) {\n  if (!tenantId) throw new Error("Missing tenant scope");\n  return fn();\n}`,
      questions: [
        {
          id: "q1",
          prompt: "Why does withTenantGuard validate tenantId before invoking fn()?",
          focusArea: "Security & Isolation",
          expectedKeywords: ["tenant", "isolation", "boundary", "error"],
        },
        {
          id: "q2",
          prompt: "How would you prevent race conditions if fn() mutates shared state?",
          focusArea: "Concurrency",
          expectedKeywords: ["transaction", "lock", "atomic", "idempotent"],
        },
        {
          id: "q3",
          prompt: "What generic type safety advantage does <T> give callers here?",
          focusArea: "TypeScript Design",
          expectedKeywords: ["type", "inference", "return", "compile"],
        },
      ],
      answers: [
        { questionId: "q1", answer: "It enforces tenant boundary before executing downstream queries so unauthorized access fails fast.", score: 92, feedback: "Accurate security boundary reasoning." },
        { questionId: "q2", answer: "Wrap mutations in an atomic DB transaction or optimistic version lock.", score: 88, feedback: "Solid concurrency control strategy." },
        { questionId: "q3", answer: "Preserves compile-time return type inference without casting.", score: 94, feedback: "Clear understanding of TypeScript generics." },
      ],
      overallScore: 91,
      passed: true,
      createdAt: "2026-11-12T09:00:00.000Z",
    },
  ];

  const campusResources: CampusResource[] = [
    { id: "res-aud", tenantId: "tenant-apex", name: "Ramanujan Main Auditorium", kind: "Auditorium", capacity: 320, equipment: ["4K Projection", "Livestream Rig", "Dual Mic Array"] },
    { id: "res-gpu", tenantId: "tenant-apex", name: "NVIDIA A100 AI & GPU Lab", kind: "GPU Lab", capacity: 48, equipment: ["8x A100 Cluster", "Ubuntu Workstations"] },
    { id: "res-rob", tenantId: "tenant-apex", name: "Mechatronics & Robotics Bay", kind: "Robotics Lab", capacity: 36, equipment: ["6-DOF Arms", "SolidWorks Nodes", "Oscilloscopes"] },
    { id: "res-sem", tenantId: "tenant-apex", name: "Placement Seminar Room B2", kind: "Seminar Hall", capacity: 80, equipment: ["Smartboard", "Interview Pods"] },
    { id: "res-hor-aud", tenantId: "tenant-horizon", name: "Horizon Innovation Hall", kind: "Auditorium", capacity: 250, equipment: ["PA System", "Projector"] },
  ];

  const campusEvents: CampusEvent[] = [
    {
      id: "evt-hack-1",
      tenantId: "tenant-apex",
      title: "OrbitBridge Cloud & Systems Hackathon",
      category: "Hackathon",
      venueId: "res-gpu",
      venueName: "NVIDIA A100 AI & GPU Lab",
      startTime: "2026-12-12T09:00:00.000Z",
      endTime: "2026-12-12T18:00:00.000Z",
      awardedSkillId: "sk-docker",
      awardedSkillName: "Docker & Cloud DevOps",
      qrCodeToken: "ORBIT-EVT-CLOUD-2026",
      capacity: 48,
      rsvpStudentIds: ["stu-aarav", "stu-priya"],
      checkedInStudentIds: ["stu-priya"],
    },
    {
      id: "evt-cad-2",
      tenantId: "tenant-apex",
      title: "AeroForge CAD & FEA Industry Workshop",
      category: "Workshop",
      venueId: "res-rob",
      venueName: "Mechatronics & Robotics Bay",
      startTime: "2026-12-14T14:00:00.000Z",
      endTime: "2026-12-14T17:00:00.000Z",
      awardedSkillId: "sk-cad",
      awardedSkillName: "SolidWorks & FEA CAD Design",
      qrCodeToken: "ORBIT-EVT-CAD-2026",
      capacity: 36,
      rsvpStudentIds: ["stu-meera"],
      checkedInStudentIds: [],
    },
    {
      id: "evt-hor-1",
      tenantId: "tenant-horizon",
      title: "Horizon FinTech Data Sprint",
      category: "Hackathon",
      venueId: "res-hor-aud",
      venueName: "Horizon Innovation Hall",
      startTime: "2026-12-15T10:00:00.000Z",
      endTime: "2026-12-15T17:00:00.000Z",
      awardedSkillId: "sk-fin",
      awardedSkillName: "Financial Risk Modeling",
      qrCodeToken: "HORIZON-EVT-FIN-2026",
      capacity: 150,
      rsvpStudentIds: ["stu-hor-1"],
      checkedInStudentIds: [],
    },
  ];

  const resourceBookings: ResourceBooking[] = [
    {
      id: "bk-1",
      tenantId: "tenant-apex",
      resourceId: "res-gpu",
      resourceName: "NVIDIA A100 AI & GPU Lab",
      title: "OrbitBridge Cloud & Systems Hackathon",
      bookedById: "adm-kavita",
      bookedByName: "Dr. Kavita Rao",
      purpose: "Campus Event",
      startTime: "2026-12-12T09:00:00.000Z",
      endTime: "2026-12-12T18:00:00.000Z",
      status: "confirmed",
    },
    {
      id: "bk-2",
      tenantId: "tenant-apex",
      resourceId: "res-aud",
      resourceName: "Ramanujan Main Auditorium",
      title: "Nexus Cloud Systems Campus Drive",
      bookedById: "adm-kavita",
      bookedByName: "Dr. Kavita Rao",
      purpose: "Placement Drive",
      startTime: "2026-12-16T09:30:00.000Z",
      endTime: "2026-12-16T16:30:00.000Z",
      status: "confirmed",
    },
  ];

  const helpdeskTickets: HelpdeskTicket[] = [
    {
      id: "tkt-1",
      tenantId: "tenant-apex",
      requesterId: "stu-aarav",
      requesterName: "Aarav Sharma",
      title: "GPU Lab Docker Daemon Permission Denied",
      description: "Workstations 14-18 in GPU Lab need docker group membership for hackathon containers.",
      category: "IT & Network",
      priority: "high",
      aiTriageSummary: "Routed to Campus SysAdmin: Add lab user group to docker socket & restart rootless daemon.",
      slaHours: 4,
      status: "in_progress",
      createdAt: "2026-12-06T11:00:00.000Z",
    },
    {
      id: "tkt-2",
      tenantId: "tenant-apex",
      requesterId: "stu-meera",
      requesterName: "Meera Nair",
      title: "SolidWorks License Seat Renewal for Robotics Bay",
      description: "3 floating licenses expiring before Friday FEA workshop.",
      category: "Academics & Exams",
      priority: "urgent",
      aiTriageSummary: "Urgent academic tool dependency ahead of scheduled workshop; escalated to Lab Coordinator.",
      slaHours: 2,
      status: "open",
      createdAt: "2026-12-07T08:15:00.000Z",
    },
  ];

  const academicSubmissions: AcademicSubmission[] = [
    {
      id: "acad-1",
      tenantId: "tenant-apex",
      studentId: "stu-meera",
      courseCode: "ME-402",
      title: "Autonomous Drone Gimbal FEA Stress Simulation",
      summary: "Transient structural & thermal finite-element analysis achieving 2.4x safety factor under 6G load.",
      skillId: "sk-cad",
      skillName: "SolidWorks & FEA CAD Design",
      grade: "A+",
      evidenceId: "ev-stu-meera-sk-cad",
      submittedAt: "2026-11-20T15:00:00.000Z",
    },
    {
      id: "acad-2",
      tenantId: "tenant-apex",
      studentId: "stu-aarav",
      courseCode: "CS-411",
      title: "PostgreSQL Multi-Tenant RLS Benchmark & Indexing Lab",
      summary: "Designed composite B-tree + partial indexes reducing p99 tenant query latency from 142ms to 11ms.",
      skillId: "sk-sql",
      skillName: "PostgreSQL & Query Tuning",
      grade: "A",
      evidenceId: "ev-stu-aarav-sk-sql",
      submittedAt: "2026-11-22T12:00:00.000Z",
    },
  ];

  const inventoryAssets: InventoryAsset[] = [
    {
      id: "inv-1",
      tenantId: "tenant-nexus",
      sku: "NX-GPU-H100-NODE",
      name: "H100 Inference Cluster Node Kits",
      category: "Cloud Compute",
      supplier: "VoltEdge Systems",
      currentStock: 14,
      reorderPoint: 20,
      dailyBurnRate: 2.2,
      leadTimeDays: 11,
      expectedLeadTimeDays: 5,
      unitCostInr: 48500,
      status: "critical",
    },
    {
      id: "inv-2",
      tenantId: "tenant-nexus",
      sku: "NX-NVME-4TB-ENT",
      name: "Enterprise Gen5 NVMe Telemetry Drives",
      category: "Cloud Compute",
      supplier: "Kinetix Storage",
      currentStock: 68,
      reorderPoint: 30,
      dailyBurnRate: 1.5,
      leadTimeDays: 4,
      expectedLeadTimeDays: 4,
      unitCostInr: 18500,
      status: "healthy",
    },
    {
      id: "inv-3",
      tenantId: "tenant-nexus",
      sku: "NX-EDGE-GATEWAY",
      name: "Telemetry Edge Gateways v3",
      category: "Semiconductors",
      supplier: "SilicaLink India",
      currentStock: 22,
      reorderPoint: 25,
      dailyBurnRate: 1.8,
      leadTimeDays: 7,
      expectedLeadTimeDays: 6,
      unitCostInr: 12400,
      status: "low_stock",
    },
    {
      id: "inv-4",
      tenantId: "tenant-aeroforge",
      sku: "AF-TI6AL4V-BILLET",
      name: "Aerospace Ti-6Al-4V CNC Billets",
      category: "Robotics Hardware",
      supplier: "Deccan Alloys",
      currentStock: 9,
      reorderPoint: 18,
      dailyBurnRate: 1.4,
      leadTimeDays: 9,
      expectedLeadTimeDays: 5,
      unitCostInr: 32000,
      status: "critical",
    },
    {
      id: "inv-5",
      tenantId: "tenant-aeroforge",
      sku: "AF-SERVO-6DOF",
      name: "Brushless Harmonic Servo Actuators",
      category: "Robotics Hardware",
      supplier: "KinetiDrive Robotics",
      currentStock: 44,
      reorderPoint: 20,
      dailyBurnRate: 1.1,
      leadTimeDays: 4,
      expectedLeadTimeDays: 4,
      unitCostInr: 21500,
      status: "healthy",
    },
  ];

  const opsMetrics: OpsMetricsSnapshot[] = [
    { id: "ops-n-1", tenantId: "tenant-nexus", period: "Jul", efficiencyScore: 78, sprintVelocity: 42, workforceReadinessPct: 68, slaCompliancePct: 91, revenueImpactLakhs: 112 },
    { id: "ops-n-2", tenantId: "tenant-nexus", period: "Aug", efficiencyScore: 81, sprintVelocity: 46, workforceReadinessPct: 72, slaCompliancePct: 92, revenueImpactLakhs: 124 },
    { id: "ops-n-3", tenantId: "tenant-nexus", period: "Sep", efficiencyScore: 83, sprintVelocity: 49, workforceReadinessPct: 76, slaCompliancePct: 94, revenueImpactLakhs: 138 },
    { id: "ops-n-4", tenantId: "tenant-nexus", period: "Oct", efficiencyScore: 86, sprintVelocity: 54, workforceReadinessPct: 81, slaCompliancePct: 95, revenueImpactLakhs: 151 },
    { id: "ops-n-5", tenantId: "tenant-nexus", period: "Nov", efficiencyScore: 89, sprintVelocity: 58, workforceReadinessPct: 85, slaCompliancePct: 97, revenueImpactLakhs: 169 },
    { id: "ops-a-1", tenantId: "tenant-aeroforge", period: "Sep", efficiencyScore: 76, sprintVelocity: 34, workforceReadinessPct: 70, slaCompliancePct: 89, revenueImpactLakhs: 95 },
    { id: "ops-a-2", tenantId: "tenant-aeroforge", period: "Oct", efficiencyScore: 82, sprintVelocity: 39, workforceReadinessPct: 77, slaCompliancePct: 93, revenueImpactLakhs: 114 },
    { id: "ops-a-3", tenantId: "tenant-aeroforge", period: "Nov", efficiencyScore: 87, sprintVelocity: 44, workforceReadinessPct: 83, slaCompliancePct: 96, revenueImpactLakhs: 132 },
  ];

  const workflows: AutomationWorkflow[] = [
    {
      id: "wf-nexus-1",
      tenantId: "tenant-nexus",
      name: "Low Inventory & Supplier Delay -> Reorder + Alert",
      description: "Detects critical stockout days <= 7 or supplier delay > 3 days, checks cost threshold, and routes PO approval.",
      active: true,
      nodes: [
        { id: "n1", kind: "trigger", label: "Low Inventory Threshold", config: { metric: "daysToStockout", threshold: 7 }, position: { x: 40, y: 120 } },
        { id: "n2", kind: "condition", label: "Order Cost >= INR 50,000?", config: { field: "orderCostInr", operator: ">=", value: 50000 }, position: { x: 320, y: 120 } },
        { id: "n3", kind: "action", label: "Create Reorder PO + Human Sign-Off", config: { actionType: "create_reorder_po", requiresApproval: true }, position: { x: 610, y: 50 } },
        { id: "n4", kind: "action", label: "Send Ops Slack/Webhook Alert", config: { actionType: "notify_ops" }, position: { x: 610, y: 200 } },
      ],
      edges: [
        { id: "e1", source: "n1", target: "n2", label: "on trigger" },
        { id: "e2", source: "n2", target: "n3", label: "true" },
        { id: "e3", source: "n2", target: "n4", label: "always" },
      ],
      lastRunAt: "2026-12-06T16:20:00.000Z",
    },
    {
      id: "wf-nexus-2",
      tenantId: "tenant-nexus",
      name: "Bounty Passed -> Fast-Track Candidate Pipeline",
      description: "When a student scores >= 85% on a Micro-Bounty, auto-award Industry-Verified proof and fast-track to Drive shortlist.",
      active: true,
      nodes: [
        { id: "n1", kind: "trigger", label: "New Bounty Submission Passed", config: { event: "bounty_passed" }, position: { x: 40, y: 120 } },
        { id: "n2", kind: "condition", label: "Rubric Score >= 85%", config: { field: "rubricScore", operator: ">=", value: 85 }, position: { x: 320, y: 120 } },
        { id: "n3", kind: "action", label: "Auto-Fast-Track Candidate to Drive", config: { actionType: "fast_track_candidate" }, position: { x: 610, y: 120 } },
      ],
      edges: [
        { id: "e1", source: "n1", target: "n2" },
        { id: "e2", source: "n2", target: "n3", label: ">= 85%" },
      ],
    },
    {
      id: "wf-aero-1",
      tenantId: "tenant-aeroforge",
      name: "CNC Billet Stockout -> Launch Campus CAD Bounty",
      description: "Turns manufacturing material shortage or fixture redesign backlog into a Campus Micro-Bounty.",
      active: true,
      nodes: [
        { id: "n1", kind: "trigger", label: "CNC Material Stockout Alert", config: { metric: "daysToStockout", threshold: 8 }, position: { x: 40, y: 120 } },
        { id: "n2", kind: "condition", label: "Confidence >= 80%", config: { field: "confidence", operator: ">=", value: 80 }, position: { x: 320, y: 120 } },
        { id: "n3", kind: "action", label: "Create Reorder PO + Alert Ops", config: { actionType: "create_reorder_po", requiresApproval: true }, position: { x: 610, y: 120 } },
      ],
      edges: [
        { id: "e1", source: "n1", target: "n2" },
        { id: "e2", source: "n2", target: "n3" },
      ],
    },
  ];

  const workflowRuns: WorkflowRunLog[] = [];

  const bounties: IndustryBounty[] = [
    {
      id: "bnt-1",
      industryTenantId: "tenant-nexus",
      industryName: "Nexus Cloud Systems",
      title: "Build Idempotent Webhook Retry Queue in TypeScript",
      domain: "CS",
      problemBrief: "Design an exponential-backoff retry queue with dead-letter inspection and duplicate delivery protection for high-throughput billing webhooks.",
      rubricCriteria: ["Idempotency key deduplication", "Exponential backoff with jitter", "Unit tests covering retries & DLQ"],
      rewardInr: 15000,
      skillId: "sk-ts",
      skillName: "TypeScript & Node.js",
      fastTrackDriveId: "drv-nexus-1",
      status: "open",
      createdAt: "2026-11-28T10:00:00.000Z",
    },
    {
      id: "bnt-2",
      industryTenantId: "tenant-nexus",
      industryName: "Nexus Cloud Systems",
      title: "Optimize Multi-Tenant Postgres RLS Partition Query",
      domain: "Data",
      problemBrief: "Rewrite a slow tenant analytics aggregation query using composite indexes and materialized rollups under 20ms p95.",
      rubricCriteria: ["EXPLAIN ANALYZE speedup >= 4x", "Zero cross-tenant leakage", "Clean SQL migration script"],
      rewardInr: 12000,
      skillId: "sk-sql",
      skillName: "PostgreSQL & Query Tuning",
      fastTrackDriveId: "drv-nexus-1",
      status: "open",
      createdAt: "2026-12-01T10:00:00.000Z",
    },
    {
      id: "bnt-3",
      industryTenantId: "tenant-aeroforge",
      industryName: "AeroForge Manufacturing",
      title: "Lightweight UAV Carbon-Alloy Bracket Topology Optimization",
      domain: "Mechanical",
      problemBrief: "Reduce bracket mass by >= 22% using SolidWorks FEA topology study while keeping peak Von Mises stress below 180 MPa.",
      rubricCriteria: ["Mass reduction >= 22%", "Safety factor >= 2.0", "STEP + FEA mesh report"],
      rewardInr: 18000,
      skillId: "sk-cad",
      skillName: "SolidWorks & FEA CAD Design",
      fastTrackDriveId: "drv-aero-1",
      status: "open",
      createdAt: "2026-12-02T10:00:00.000Z",
    },
    {
      id: "bnt-4",
      industryTenantId: "tenant-fingrid",
      industryName: "FinGrid Analytics",
      title: "Real-Time UPI Fraud Velocity Feature Pipeline",
      domain: "Data",
      problemBrief: "Implement sliding-window velocity aggregations in Python with deterministic unit tests and latency under 15ms.",
      rubricCriteria: ["Accurate 5m/1h window features", "Edge-case handling", "Clean Python typing"],
      rewardInr: 20000,
      skillId: "sk-py",
      skillName: "Python & ML Pipelines",
      status: "open",
      createdAt: "2026-12-03T10:00:00.000Z",
    },
  ];

  const bountySubmissions: BountySubmission[] = [
    {
      id: "bsub-1",
      bountyId: "bnt-1",
      bountyTitle: "Build Idempotent Webhook Retry Queue in TypeScript",
      studentId: "stu-aarav",
      studentName: "Aarav Sharma",
      studentTenantId: "tenant-apex",
      solutionSummary: "Implemented token-bucket rate limiter + Redis/Postgres idempotency ledger with full jitter exponential backoff.",
      repoOrArtifactUrl: "https://github.com/vercel/next.js",
      rubricScore: 93,
      status: "submitted",
      submittedAt: "2026-12-06T14:20:00.000Z",
    },
    {
      id: "bsub-2",
      bountyId: "bnt-3",
      bountyTitle: "Lightweight UAV Carbon-Alloy Bracket Topology Optimization",
      studentId: "stu-meera",
      studentName: "Meera Nair",
      studentTenantId: "tenant-apex",
      solutionSummary: "Achieved 26.4% mass reduction with 2.3x factor of safety in SolidWorks Simulation.",
      repoOrArtifactUrl: "https://orbitbridge.app/artifacts/uav-bracket-fea.step",
      rubricScore: 95,
      status: "verified_awarded",
      reviewerNote: "Outstanding FEA mesh convergence and clean manufacturing tolerances.",
      submittedAt: "2026-12-05T16:10:00.000Z",
    },
  ];

  const drives: PlacementDrive[] = [
    {
      id: "drv-nexus-1",
      collegeTenantId: "tenant-apex",
      industryTenantId: "tenant-nexus",
      companyName: "Nexus Cloud Systems",
      roleTitle: "Associate Cloud & Full-Stack Engineer",
      packageLpa: 14.5,
      driveDate: "2026-12-16",
      startTime: "2026-12-16T09:30:00.000Z",
      endTime: "2026-12-16T16:30:00.000Z",
      venueId: "res-aud",
      venueName: "Ramanujan Main Auditorium",
      activeRuleVersionId: "rv-nexus-v1.1",
      status: "upcoming",
    },
    {
      id: "drv-aero-1",
      collegeTenantId: "tenant-apex",
      industryTenantId: "tenant-aeroforge",
      companyName: "AeroForge Manufacturing",
      roleTitle: "Mechatronics & CAD Systems Engineer",
      packageLpa: 12.0,
      driveDate: "2026-12-18",
      startTime: "2026-12-18T10:00:00.000Z",
      endTime: "2026-12-18T16:00:00.000Z",
      venueId: "res-rob",
      venueName: "Mechatronics & Robotics Bay",
      activeRuleVersionId: "rv-aero-v1.0",
      status: "upcoming",
    },
    {
      id: "drv-fin-1",
      collegeTenantId: "tenant-apex",
      industryTenantId: "tenant-fingrid",
      companyName: "FinGrid Analytics",
      roleTitle: "Risk Data & Platform Analyst",
      packageLpa: 16.0,
      driveDate: "2026-12-20",
      startTime: "2026-12-20T09:00:00.000Z",
      endTime: "2026-12-20T15:00:00.000Z",
      venueId: "res-sem",
      venueName: "Placement Seminar Room B2",
      activeRuleVersionId: "rv-fin-v1.0",
      status: "upcoming",
    },
    {
      id: "drv-hor-1",
      collegeTenantId: "tenant-horizon",
      industryTenantId: "tenant-fingrid",
      companyName: "FinGrid Analytics",
      roleTitle: "Associate Risk Engineer",
      packageLpa: 13.5,
      driveDate: "2026-12-22",
      startTime: "2026-12-22T10:00:00.000Z",
      endTime: "2026-12-22T16:00:00.000Z",
      venueId: "res-hor-aud",
      venueName: "Horizon Innovation Hall",
      activeRuleVersionId: "rv-hor-v1.0",
      status: "upcoming",
    },
  ];

  const ruleVersions: EligibilityRuleVersion[] = [
    {
      id: "rv-nexus-v1.1",
      driveId: "drv-nexus-1",
      version: "v1.1",
      publishedBy: "Dr. Kavita Rao",
      publishedAt: "2026-11-25T10:00:00.000Z",
      predicates: [
        { id: "p-cgpa", field: "cgpa", operator: ">=", value: 7.5, label: "Minimum CGPA >= 7.5" },
        { id: "p-backlogs", field: "backlogs", operator: "<=", value: 0, label: "Active Backlogs == 0" },
        { id: "p-branch", field: "branch", operator: "in", value: ["CSE", "ECE", "Business"], label: "Eligible Branches: CSE, ECE, Business" },
        { id: "p-skill", field: "verifiedSkill", operator: "has_verified", value: "sk-ts", label: "Verified Skill: TypeScript & Node.js" },
      ],
    },
    {
      id: "rv-aero-v1.0",
      driveId: "drv-aero-1",
      version: "v1.0",
      publishedBy: "Dr. Kavita Rao",
      publishedAt: "2026-11-26T10:00:00.000Z",
      predicates: [
        { id: "p-cgpa", field: "cgpa", operator: ">=", value: 7.5, label: "Minimum CGPA >= 7.5" },
        { id: "p-backlogs", field: "backlogs", operator: "<=", value: 0, label: "Active Backlogs == 0" },
        { id: "p-branch", field: "branch", operator: "in", value: ["Mechanical", "ECE"], label: "Eligible Branches: Mechanical, ECE" },
        { id: "p-skill", field: "verifiedSkill", operator: "has_verified", value: "sk-cad", label: "Verified Skill: SolidWorks & FEA CAD Design" },
      ],
    },
    {
      id: "rv-fin-v1.0",
      driveId: "drv-fin-1",
      version: "v1.0",
      publishedBy: "Dr. Kavita Rao",
      publishedAt: "2026-11-27T10:00:00.000Z",
      predicates: [
        { id: "p-cgpa", field: "cgpa", operator: ">=", value: 8.0, label: "Minimum CGPA >= 8.0" },
        { id: "p-backlogs", field: "backlogs", operator: "<=", value: 0, label: "Active Backlogs == 0" },
        { id: "p-skill", field: "verifiedSkill", operator: "has_verified", value: "sk-sql", label: "Verified Skill: PostgreSQL & Query Tuning" },
      ],
    },
    {
      id: "rv-hor-v1.0",
      driveId: "drv-hor-1",
      version: "v1.0",
      publishedBy: "Prof. Vikram Menon",
      publishedAt: "2026-11-27T10:00:00.000Z",
      predicates: [
        { id: "p-cgpa", field: "cgpa", operator: ">=", value: 7.0, label: "Minimum CGPA >= 7.0" },
        { id: "p-backlogs", field: "backlogs", operator: "<=", value: 0, label: "Active Backlogs == 0" },
        { id: "p-skill", field: "verifiedSkill", operator: "has_verified", value: "sk-sql", label: "Verified Skill: PostgreSQL & Query Tuning" },
      ],
    },
  ];

  const driveApplications: DriveApplication[] = [
    {
      id: "app-1",
      driveId: "drv-nexus-1",
      studentId: "stu-priya",
      tenantId: "tenant-apex",
      status: "shortlisted",
      eligibilitySnapshot: {
        eligible: true,
        ruleVersionId: "rv-nexus-v1.1",
        ruleVersion: "v1.1",
        snapshot: { cgpa: 9.1, backlogs: 0, branch: "CSE", verifiedSkills: ["sk-ts", "sk-sql", "sk-sec", "sk-docker"] },
        predicateResults: [],
      },
      appliedAt: "2026-12-01T10:00:00.000Z",
    },
    {
      id: "app-2",
      driveId: "drv-aero-1",
      studentId: "stu-meera",
      tenantId: "tenant-apex",
      status: "shortlisted",
      fastTrackedFromBounty: true,
      eligibilitySnapshot: {
        eligible: true,
        ruleVersionId: "rv-aero-v1.0",
        ruleVersion: "v1.0",
        snapshot: { cgpa: 8.92, backlogs: 0, branch: "Mechanical", verifiedSkills: ["sk-cad", "sk-plc"] },
        predicateResults: [],
      },
      appliedAt: "2026-12-05T16:30:00.000Z",
    },
  ];

  const appeals: EligibilityAppeal[] = [
    {
      id: "apl-1",
      driveId: "drv-nexus-1",
      driveTitle: "Nexus Cloud Systems · Associate Cloud & Full-Stack Engineer",
      studentId: "stu-dev",
      studentName: "Devansh Kulkarni",
      tenantId: "tenant-apex",
      ruleVersionId: "rv-nexus-v1.1",
      reason: "CGPA is 7.45 vs 7.50 cutoff, but I have verified Verilog + ROS2 systems projects and passed Code Defense.",
      supportingEvidenceUrl: "https://orbitbridge.app/passport/devansh-kulkarni",
      status: "pending",
      createdAt: "2026-12-06T09:40:00.000Z",
    },
  ];

  const mockQuestions: MockQuestion[] = [
    {
      id: "mq-apt-1",
      tenantId: "tenant-apex",
      round: "aptitude",
      domain: "Quantitative & Logic",
      prompt: "A multi-tenant API cluster processes 1,200 req/s across 4 nodes. If 1 node fails and traffic surges by 25%, what throughput per remaining node is required?",
      options: ["400 req/s", "500 req/s", "550 req/s", "600 req/s"],
      correctOptionIndex: 1,
      difficulty: "medium",
    },
    {
      id: "mq-apt-2",
      tenantId: "tenant-apex",
      round: "aptitude",
      domain: "Systems & Data",
      prompt: "In a SHA-256 hash-chained audit log of N records, modifying record #3 requires recomputing hashes for:",
      options: ["Only record #3", "Records #1 through #3", "Records #3 through #N", "Zero records if indexed"],
      correctOptionIndex: 2,
      difficulty: "easy",
    },
    {
      id: "mq-apt-3",
      tenantId: "tenant-apex",
      round: "aptitude",
      domain: "Fairness Math",
      prompt: "Under the Four-Fifths (0.80) adverse-impact rule, if Group A has a 50% shortlist rate, what is the minimum shortlist rate Group B must maintain to avoid a fairness flag?",
      options: ["30%", "35%", "40%", "45%"],
      correctOptionIndex: 2,
      difficulty: "medium",
    },
    {
      id: "mq-code-1",
      tenantId: "tenant-apex",
      round: "coding",
      domain: "Algorithms & Systems",
      prompt: "Write a function `solve(items)` that takes an array of `{ sku, stock, burnRate }` objects and returns an array of `sku` strings sorted by lowest days-to-stockout (`stock / burnRate`), filtering only items with `< 10` days left.",
      starterCode: `function solve(items) {\n  // Return SKUs with (stock / burnRate) < 10 sorted ascending\n  return items\n    .filter((x) => x.burnRate > 0 && x.stock / x.burnRate < 10)\n    .sort((a, b) => a.stock / a.burnRate - b.stock / b.burnRate)\n    .map((x) => x.sku);\n}`,
      testCases: [
        { input: JSON.stringify([{ sku: "A1", stock: 10, burnRate: 2 }, { sku: "B2", stock: 50, burnRate: 2 }]), expected: JSON.stringify(["A1"]), hidden: false },
        { input: JSON.stringify([{ sku: "C3", stock: 16, burnRate: 2 }, { sku: "D4", stock: 9, burnRate: 3 }]), expected: JSON.stringify(["D4", "C3"]), hidden: false },
        { input: JSON.stringify([{ sku: "E5", stock: 100, burnRate: 5 }]), expected: JSON.stringify([]), hidden: true },
      ],
      difficulty: "medium",
    },
  ];

  const mockAttempts: MockDriveAttempt[] = [
    {
      id: "ma-1",
      tenantId: "tenant-apex",
      studentId: "stu-aarav",
      targetRole: "Full-Stack Cloud Engineer",
      aptitudeScore: 88,
      codingScore: 92,
      interviewScore: 84,
      overallScore: 88,
      diagnosticSummary: "Strong TypeScript & data modeling execution. Next step: verify Docker/DevOps & complete Nexus webhook bounty.",
      recommendedBountyIds: ["bnt-1", "bnt-2"],
      roadmapSteps: [
        { id: "rm-1", title: "Verify TypeScript & Node.js via Code Defense", skill: "TypeScript & Node.js", status: "done" },
        { id: "rm-2", title: "Submit Idempotent Webhook Retry Bounty", skill: "TypeScript & Node.js", status: "in_progress" },
        { id: "rm-3", title: "Complete Cloud Hackathon QR Check-In for Docker Proof", skill: "Docker & Cloud DevOps", status: "todo" },
      ],
      completedAt: "2026-12-03T18:00:00.000Z",
    },
  ];

  const agentProposals: AgentProposal[] = [
    {
      id: "ag-prop-1",
      tenantId: "tenant-apex",
      agentType: "placement_risk_forecaster",
      title: "14 Students Flagged for Skill-Gap Bootcamp Ahead of FinGrid Drive",
      summary: "Cohort analysis shows 14 final-year students meet CGPA >= 8.0 but lack verified PostgreSQL proof required by FinGrid v1.0.",
      confidence: 0.91,
      reasonCodes: ["MISSING_VERIFIED_SK_SQL", "HIGH_CGPA_ELIGIBLE_COHORT", "DRIVE_DEADLINE_IN_13_DAYS"],
      affectedEntityIds: ["stu-kabir", "stu-apex-8", "stu-apex-10"],
      recommendedAction: "Schedule 2-week PostgreSQL Query Tuning lab sprint & notify eligible students.",
      status: "pending_human_review",
      createdAt: "2026-12-06T12:00:00.000Z",
    },
    {
      id: "ag-prop-2",
      tenantId: "tenant-apex",
      agentType: "jd_demand_profiler",
      title: "Update Nexus Drive v1.1 Cutoff Sensitivity Alert",
      summary: "Lowering CGPA cutoff from 7.5 to 7.25 increases eligible female & EWS candidate pool by +18% while raising Four-Fifths ratio from 0.74 to 0.89.",
      confidence: 0.88,
      reasonCodes: ["FOUR_FIFTHS_BELOW_0_80", "VERIFIED_SKILL_COMPENSATION"],
      affectedEntityIds: ["drv-nexus-1", "stu-dev"],
      recommendedAction: "Publish Eligibility Rule v1.2 with CGPA >= 7.25 and review pending appeals.",
      status: "pending_human_review",
      createdAt: "2026-12-07T09:00:00.000Z",
    },
  ];

  const outreachCampaigns: OutreachCampaign[] = [
    {
      id: "out-1",
      tenantId: "tenant-apex",
      title: "Q4 Verified Systems & CAD Cohort Invite",
      recipientCompany: "Nexus Cloud Systems",
      recipientEmail: "talent@nexuscloud.io",
      subject: "Apex Institute: 18 Code-Defended Full-Stack & Cloud Graduates Ready for Dec 16 Drive",
      body: "Sharing verified Skill Passports & Micro-Bounty winners from Apex Institute for your Dec 16 recruitment drive.",
      deliveryMode: "simulated_tracker",
      status: "replied",
      replySnippet: "Confirmed Dec 16 slot in Ramanujan Auditorium; fast-tracking top bounty finishers.",
      sentAt: "2026-12-04T11:30:00.000Z",
    },
  ];

  const consentRecords: ConsentRecord[] = [
    {
      id: "con-1",
      tenantId: "tenant-apex",
      studentId: "stu-aarav",
      purposeKey: "github_ingestion",
      purposeTitle: "Public GitHub Repository Ingestion",
      noticeText: "DPDP Purpose Notice: OrbitBridge reads public repo metadata & commit coherence solely for Evidence-Gated Skill Verification. Never runs AI-code-detector percentages.",
      granted: true,
      updatedAt: "2026-11-10T10:00:00.000Z",
    },
    {
      id: "con-2",
      tenantId: "tenant-apex",
      studentId: "stu-aarav",
      purposeKey: "recruiter_talent_discovery",
      purposeTitle: "Verified Recruiter Talent Discovery",
      noticeText: "Allows verified Industry Organizations to view your evidence trail and explainable match reasons.",
      granted: true,
      updatedAt: "2026-11-10T10:00:00.000Z",
    },
    {
      id: "con-3",
      tenantId: "tenant-apex",
      studentId: "stu-aarav",
      purposeKey: "public_skill_passport",
      purposeTitle: "Public Zero-Login Skill Passport (/passport/[handle])",
      noticeText: "Publishes your verifiable credentials, QR badge, and evidence links at a shareable URL.",
      granted: true,
      updatedAt: "2026-11-10T10:00:00.000Z",
    },
    {
      id: "con-4",
      tenantId: "tenant-apex",
      studentId: "stu-aarav",
      purposeKey: "ai_study_mock_copilot",
      purposeTitle: "AI Study Copilot & Mock Drive Diagnostics",
      noticeText: "Processes uploaded course notes and practice attempts to generate flashcards and learning roadmaps.",
      granted: true,
      updatedAt: "2026-11-10T10:00:00.000Z",
    },
    {
      id: "con-5",
      tenantId: "tenant-apex",
      studentId: "stu-aarav",
      purposeKey: "placement_risk_analytics",
      purposeTitle: "T&P Aggregated Placement Readiness Analytics",
      noticeText: "Includes anonymized/cohort readiness metrics in institutional NAAC/NIRF and What-If fairness modeling.",
      granted: true,
      updatedAt: "2026-11-10T10:00:00.000Z",
    },
  ];

  // Build valid SHA-256 hash-chained initial audit log
  const auditLog: AuditLogEntry[] = [];
  const initialEvents = [
    {
      tenantId: "tenant-apex",
      actorId: "adm-kavita",
      actorRole: "tp_officer",
      action: "ELIGIBILITY_RULE_PUBLISHED",
      entityType: "eligibility_rule_versions",
      entityId: "rv-nexus-v1.1",
      payload: { driveId: "drv-nexus-1", version: "v1.1" },
      createdAt: "2026-11-25T10:00:00.000Z",
    },
    {
      tenantId: "tenant-apex",
      actorId: "stu-aarav",
      actorRole: "student",
      action: "CODE_DEFENSE_PASSED",
      entityType: "student_skills",
      entityId: "ss-stu-aarav-sk-ts",
      payload: { skill: "TypeScript & Node.js", score: 91, repo: "vercel/next.js" },
      createdAt: "2026-11-12T09:05:00.000Z",
    },
    {
      tenantId: "tenant-aeroforge",
      actorId: "ind-ananya",
      actorRole: "industry_admin",
      action: "BOUNTY_VERIFIED_AND_FAST_TRACKED",
      entityType: "bounty_submissions",
      entityId: "bsub-2",
      payload: { studentId: "stu-meera", bountyId: "bnt-3", score: 95 },
      createdAt: "2026-12-05T16:15:00.000Z",
    },
    {
      tenantId: "tenant-apex",
      actorId: "system-agent",
      actorRole: "agent",
      action: "AGENT_PROPOSAL_QUEUED_FOR_HUMAN_REVIEW",
      entityType: "agent_proposals",
      entityId: "ag-prop-2",
      payload: { agentType: "jd_demand_profiler", status: "pending_human_review" },
      createdAt: "2026-12-07T09:00:00.000Z",
    },
  ];

  for (const ev of initialEvents) {
    auditLog.push(appendAuditEntry(auditLog, ev));
  }

  const roadmapProgress: StudentRoadmapProgress[] = [
    {
      studentId: "stu-aarav",
      activeTrackId: "backend",
      streakDays: 6,
      nodeStatuses: {
        "be-http": "completed",
        "be-docker": "in_progress",
      },
      nodeNotes: {
        "be-http": "Reviewed RFC 9110 idempotent PUT/DELETE & webhook retry keys.",
        "be-docker": "Building multi-stage Alpine container for billing worker.",
      },
      updatedAt: "2026-12-07T08:00:00.000Z",
    },
    {
      studentId: "stu-meera",
      activeTrackId: "mechanical-cad",
      streakDays: 9,
      nodeStatuses: {
        "mc-ros": "in_progress",
      },
      nodeNotes: {
        "mc-cad": "Achieved 26.4% mass reduction on UAV alloy bracket FEA.",
      },
      updatedAt: "2026-12-07T08:00:00.000Z",
    },
  ];

  const industryTargets: IndustryTarget[] = [
    {
      id: "itgt-1",
      industryTenantId: "tenant-nexus",
      title: "Backend & Cloud Engineers Hired (Q4)",
      category: "Hiring",
      currentValue: 6,
      targetValue: 10,
      unit: "hires",
      quarter: "Q4 2026",
      updatedAt: "2026-12-06T10:00:00.000Z",
    },
    {
      id: "itgt-2",
      industryTenantId: "tenant-nexus",
      title: "Average Time-to-Shortlist",
      category: "Operations",
      currentValue: 4.1,
      targetValue: 5.0,
      unit: "days",
      quarter: "Q4 2026",
      updatedAt: "2026-12-06T10:00:00.000Z",
    },
    {
      id: "itgt-3",
      industryTenantId: "tenant-nexus",
      title: "Micro-Bounty to Offer Conversion",
      category: "Bounties",
      currentValue: 38,
      targetValue: 30,
      unit: "%",
      quarter: "Q4 2026",
      updatedAt: "2026-12-06T10:00:00.000Z",
    },
    {
      id: "itgt-4",
      industryTenantId: "tenant-aeroforge",
      title: "CAD & Mechatronics Engineers Shortlisted",
      category: "Hiring",
      currentValue: 4,
      targetValue: 6,
      unit: "hires",
      quarter: "Q4 2026",
      updatedAt: "2026-12-06T10:00:00.000Z",
    },
    {
      id: "itgt-5",
      industryTenantId: "tenant-aeroforge",
      title: "Critical Alloy SKU Buffer Uptime",
      category: "Operations",
      currentValue: 94,
      targetValue: 98,
      unit: "%",
      quarter: "Q4 2026",
      updatedAt: "2026-12-06T10:00:00.000Z",
    },
  ];

  const hiringTactics: HiringTactic[] = [
    {
      id: "tac-1",
      industryTenantId: "tenant-nexus",
      roleTitle: "Associate Cloud & Full-Stack Engineer",
      sourcingTactic:
        "Prioritize Code-Defended TypeScript/PostgreSQL candidates + Webhook Retry Micro-Bounty top finishers over raw CGPA filters.",
      mustVerifySignals: [
        "AI Code Defense >= 80%",
        "Verified PostgreSQL & Query Tuning",
        "Idempotent Queue Micro-Bounty submission",
      ],
      interviewStages: [
        "15m Evidence & GitHub Commit Walkthrough",
        "45m Live Debugging & Schema Tuning",
        "30m System Ownership & Incident Trade-offs",
      ],
      redFlags: [
        "Unexplained boilerplate repos without commit coherence",
        "Unable to explain concurrency/idempotency trade-offs",
      ],
      greenFlags: [
        "Quantified p95/p99 query latency improvements",
        "Clean Zod validation & tenant isolation boundaries",
      ],
      offerPositioning:
        "14.5 LPA + direct ownership of multi-tenant billing telemetry & inference clusters.",
      updatedAt: "2026-12-05T10:00:00.000Z",
    },
    {
      id: "tac-2",
      industryTenantId: "tenant-aeroforge",
      roleTitle: "Mechatronics & CAD Systems Engineer",
      sourcingTactic:
        "Source directly from Mechanical/ECE CAD portfolio proofs and UAV Topology Optimization Micro-Bounties.",
      mustVerifySignals: [
        "Verified SolidWorks & FEA CAD Design",
        "Factor of Safety >= 2.0 on structural simulation",
      ],
      interviewStages: [
        "20m CAD Mesh & Tolerance Defense",
        "40m Manufacturing BOM & Actuator Selection",
      ],
      redFlags: ["Unconverged FEA meshes or ignored thermal loads"],
      greenFlags: ["Weight reduction > 20% with DFM manufacturability notes"],
      offerPositioning: "12.0 LPA + full robotics bay R&D rotation.",
      updatedAt: "2026-12-05T10:00:00.000Z",
    },
  ];

  const hirerNotes: HirerNote[] = [
    {
      id: "hn-1",
      industryTenantId: "tenant-nexus",
      authorId: "ind-rohan",
      authorName: "Rohan Mehta",
      studentId: "stu-aarav",
      studentName: "Aarav Sharma",
      tag: "Strong Hire",
      ratings: {
        problemSolving: 5,
        codeOwnership: 5,
        domainFit: 4,
        communication: 4,
      },
      note: "Scored 91% in Code Defense on TypeScript tenant guard and submitted clean token-bucket retry bounty. Fast-track to final panel.",
      createdAt: "2026-12-06T15:10:00.000Z",
    },
    {
      id: "hn-2",
      industryTenantId: "tenant-nexus",
      authorId: "ind-rohan",
      authorName: "Rohan Mehta",
      studentId: "stu-priya",
      studentName: "Priya Deshmukh",
      tag: "Fast-Track Offer",
      ratings: {
        problemSolving: 5,
        codeOwnership: 5,
        domainFit: 5,
        communication: 5,
      },
      note: "Verified AppSec + Postgres RLS + Docker proofs. Strongest security architecture fit in Apex cohort.",
      createdAt: "2026-12-06T17:00:00.000Z",
    },
    {
      id: "hn-3",
      industryTenantId: "tenant-aeroforge",
      authorId: "ind-ananya",
      authorName: "Ananya Iyer",
      studentId: "stu-meera",
      studentName: "Meera Nair",
      tag: "Fast-Track Offer",
      ratings: {
        problemSolving: 5,
        codeOwnership: 5,
        domainFit: 5,
        communication: 5,
      },
      note: "AeroForge UAV bracket bounty winner (26.4% mass cut, 2.3x FoS). Ready for immediate offer.",
      createdAt: "2026-12-05T18:00:00.000Z",
    },
  ];

  const campusTargets: CampusTarget[] = [
    {
      id: "ctgt-1",
      tenantId: "tenant-apex",
      branch: "CSE",
      targetPlacementPct: 92,
      currentPlacedPct: 78,
      targetVerifiedPct: 95,
      season: "2026–27",
      updatedAt: "2026-12-06T10:00:00.000Z",
    },
    {
      id: "ctgt-2",
      tenantId: "tenant-apex",
      branch: "ECE",
      targetPlacementPct: 85,
      currentPlacedPct: 68,
      targetVerifiedPct: 88,
      season: "2026–27",
      updatedAt: "2026-12-06T10:00:00.000Z",
    },
    {
      id: "ctgt-3",
      tenantId: "tenant-apex",
      branch: "Mechanical",
      targetPlacementPct: 80,
      currentPlacedPct: 64,
      targetVerifiedPct: 85,
      season: "2026–27",
      updatedAt: "2026-12-06T10:00:00.000Z",
    },
    {
      id: "ctgt-4",
      tenantId: "tenant-apex",
      branch: "Biotech",
      targetPlacementPct: 75,
      currentPlacedPct: 60,
      targetVerifiedPct: 80,
      season: "2026–27",
      updatedAt: "2026-12-06T10:00:00.000Z",
    },
    {
      id: "ctgt-5",
      tenantId: "tenant-horizon",
      branch: "CSE",
      targetPlacementPct: 88,
      currentPlacedPct: 72,
      targetVerifiedPct: 90,
      season: "2026–27",
      updatedAt: "2026-12-06T10:00:00.000Z",
    },
  ];

  const recruiterCrmNotes: RecruiterCrmNote[] = [
    {
      id: "crm-1",
      tenantId: "tenant-apex",
      companyName: "Nexus Cloud Systems",
      contactName: "Rohan Mehta (VP Eng)",
      status: "Confirmed",
      lastOutreachDate: "2026-12-04",
      nextAction: "Confirm Ramanujan Auditorium AV setup by Dec 14",
      note: "Fast-tracking Code-Defended & Webhook Micro-Bounty finalists; 14.5 LPA package.",
      updatedAt: "2026-12-05T09:00:00.000Z",
    },
    {
      id: "crm-2",
      tenantId: "tenant-apex",
      companyName: "AeroForge Manufacturing",
      contactName: "Ananya Iyer (Head of Ops)",
      status: "Confirmed",
      lastOutreachDate: "2026-12-05",
      nextAction: "Send Mechanical & ECE CAD portfolio shortlist",
      note: "Very impressed by Meera Nair's FEA bounty submission; wants 6 more CAD-verified profiles.",
      updatedAt: "2026-12-06T11:00:00.000Z",
    },
    {
      id: "crm-3",
      tenantId: "tenant-apex",
      companyName: "FinGrid Analytics",
      contactName: "Siddharth Kulkarni (Talent Lead)",
      status: "Follow-up Due",
      lastOutreachDate: "2026-12-01",
      nextAction: "Share Four-Fifths v1.2 rule simulation & SQL bootcamp cohort",
      note: "Requested 15+ PostgreSQL-verified candidates ahead of Dec 20 Risk Analyst drive.",
      updatedAt: "2026-12-06T16:00:00.000Z",
    },
    {
      id: "crm-4",
      tenantId: "tenant-horizon",
      companyName: "FinGrid Analytics",
      contactName: "Siddharth Kulkarni (Talent Lead)",
      status: "In Talks",
      lastOutreachDate: "2026-12-03",
      nextAction: "Finalize Dec 22 Innovation Hall schedule",
      note: "Reviewing Horizon FinTech Data Sprint winners.",
      updatedAt: "2026-12-06T12:00:00.000Z",
    },
  ];

  return {
    tenants,
    profiles,
    skillTaxonomy,
    studentSkills,
    skillEvidence,
    codeDefenseSessions,
    campusResources,
    campusEvents,
    resourceBookings,
    helpdeskTickets,
    academicSubmissions,
    inventoryAssets,
    opsMetrics,
    workflows,
    workflowRuns,
    bounties,
    bountySubmissions,
    drives,
    ruleVersions,
    driveApplications,
    appeals,
    mockQuestions,
    mockAttempts,
    agentProposals,
    outreachCampaigns,
    consentRecords,
    auditLog,
    roadmapProgress,
    industryTargets,
    hiringTactics,
    hirerNotes,
    campusTargets,
    recruiterCrmNotes,
  };
}
