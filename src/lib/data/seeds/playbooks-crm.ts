import type {
  CampusTarget,
  HirerNote,
  HiringTactic,
  IndustryTarget,
  RecruiterCrmNote,
  StudentRoadmapProgress,
} from "@/lib/engines/types";

export function buildPlaybooksAndCrmSeed() {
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
    roadmapProgress,
    industryTargets,
    hiringTactics,
    hirerNotes,
    campusTargets,
    recruiterCrmNotes,
  };
}
