import type {
  CodeDefenseSession,
  Profile,
  SkillEvidence,
  SkillTaxonomyItem,
  StudentSkill,
  Tenant,
} from "@/lib/engines/types";

export function buildTenantsAndSkillsSeed() {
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

  return {
    tenants,
    profiles,
    skillTaxonomy,
    studentSkills,
    skillEvidence,
    codeDefenseSessions,
  };
}
