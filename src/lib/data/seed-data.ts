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
import { buildTenantsAndSkillsSeed } from "@/lib/data/seeds/tenants-and-skills";
import { buildCampusOpsSeed } from "@/lib/data/seeds/campus-ops";
import { buildIndustryOpsSeed } from "@/lib/data/seeds/industry-ops";
import { buildPlacementsAndGovernanceSeed } from "@/lib/data/seeds/placements-governance";
import { buildPlaybooksAndCrmSeed } from "@/lib/data/seeds/playbooks-crm";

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
  return {
    ...buildTenantsAndSkillsSeed(),
    ...buildCampusOpsSeed(),
    ...buildIndustryOpsSeed(),
    ...buildPlacementsAndGovernanceSeed(),
    ...buildPlaybooksAndCrmSeed(),
  };
}
