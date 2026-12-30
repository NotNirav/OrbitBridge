export type TenantType = "college" | "industry";

export type UserRole =
  | "student"
  | "campus_admin"
  | "tp_officer"
  | "industry_admin"
  | "recruiter";

export type SkillStatus =
  | "claimed"
  | "observed"
  | "evidence_linked"
  | "verified"
  | "expired";

export type EvidenceSourceType =
  | "github_repo"
  | "code_defense"
  | "micro_bounty"
  | "academic_lab"
  | "cad_portfolio"
  | "campus_event"
  | "certificate"
  | "mentor_attestation";

export type EvidenceVerificationState = "pending" | "verified" | "rejected" | "expired";

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  type: TenantType;
  tier?: "Tier-1" | "Tier-2" | "Enterprise" | "Mid-Market";
  sector?: string;
  location: string;
}

export interface Profile {
  id: string;
  tenantId: string;
  role: UserRole;
  fullName: string;
  handle: string;
  email: string;
  branch?: string;
  batchYear?: number;
  cgpa?: number;
  backlogs?: number;
  gender?: "Female" | "Male" | "Non-Binary";
  category?: "General" | "OBC" | "SC/ST" | "EWS";
  collegeTier?: "Tier-1" | "Tier-2";
  githubUsername?: string;
  targetRole?: string;
  isMinor?: boolean;
  isPublicPassport?: boolean;
  avatarColor?: string;
}

export interface SkillTaxonomyItem {
  id: string;
  name: string;
  domain: "CS" | "ECE" | "Mechanical" | "Biotech" | "Business" | "Data";
  escoUri: string;
  onetCode: string;
  nsqfLevel: number;
  prerequisites: string[];
}

export interface SkillEvidence {
  id: string;
  tenantId: string;
  studentId: string;
  skillId: string;
  sourceType: EvidenceSourceType;
  title: string;
  description: string;
  proofUrl: string;
  artifactHash: string;
  state: EvidenceVerificationState;
  verifiedBy?: string;
  createdAt: string;
  expiresAt?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface StudentSkill {
  id: string;
  tenantId: string;
  studentId: string;
  skillId: string;
  skillName: string;
  domain: SkillTaxonomyItem["domain"];
  status: SkillStatus;
  proficiency: number; // 0-100
  defended: boolean;
  lastVerifiedAt?: string;
  expiresAt?: string;
  evidenceIds: string[];
}

export interface CodeDefenseQuestion {
  id: string;
  prompt: string;
  focusArea: string;
  expectedKeywords: string[];
}

export interface CodeDefenseSession {
  id: string;
  tenantId: string;
  studentId: string;
  skillId: string;
  skillName: string;
  repoName: string;
  codeSnippet: string;
  questions: CodeDefenseQuestion[];
  answers: Array<{ questionId: string; answer: string; score: number; feedback: string }>;
  overallScore: number;
  passed: boolean;
  createdAt: string;
}

export interface CampusEvent {
  id: string;
  tenantId: string;
  title: string;
  category: "Hackathon" | "Workshop" | "Club" | "Tech Talk";
  venueId: string;
  venueName: string;
  startTime: string;
  endTime: string;
  awardedSkillId: string;
  awardedSkillName: string;
  qrCodeToken: string;
  capacity: number;
  rsvpStudentIds: string[];
  checkedInStudentIds: string[];
}

export interface CampusResource {
  id: string;
  tenantId: string;
  name: string;
  kind: "Auditorium" | "GPU Lab" | "Robotics Lab" | "Study Room" | "Seminar Hall";
  capacity: number;
  equipment: string[];
}

export interface ResourceBooking {
  id: string;
  tenantId: string;
  resourceId: string;
  resourceName: string;
  title: string;
  bookedById: string;
  bookedByName: string;
  purpose: "Campus Event" | "Placement Drive" | "Lab Session" | "Study Group";
  startTime: string;
  endTime: string;
  status: "confirmed" | "cancelled";
}

export interface HelpdeskTicket {
  id: string;
  tenantId: string;
  requesterId: string;
  requesterName: string;
  title: string;
  description: string;
  category: "IT & Network" | "Hostel & Facilities" | "Academics & Exams" | "Placement Cell";
  priority: "low" | "medium" | "high" | "urgent";
  aiTriageSummary: string;
  slaHours: number;
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
}

export interface AcademicSubmission {
  id: string;
  tenantId: string;
  studentId: string;
  courseCode: string;
  title: string;
  summary: string;
  skillId: string;
  skillName: string;
  grade: string;
  evidenceId: string;
  submittedAt: string;
}

export interface InventoryAsset {
  id: string;
  tenantId: string;
  sku: string;
  name: string;
  category: "Semiconductors" | "Cloud Compute" | "Robotics Hardware" | "Lab Reagents";
  supplier: string;
  currentStock: number;
  reorderPoint: number;
  dailyBurnRate: number;
  leadTimeDays: number;
  unitCostInr: number;
  expectedLeadTimeDays: number;
  status: "healthy" | "low_stock" | "critical" | "reordered";
}

export interface OpsMetricsSnapshot {
  id: string;
  tenantId: string;
  period: string;
  efficiencyScore: number;
  sprintVelocity: number;
  workforceReadinessPct: number;
  slaCompliancePct: number;
  revenueImpactLakhs: number;
}

export type WorkflowNodeKind = "trigger" | "condition" | "action";

export interface WorkflowNodeDef {
  id: string;
  kind: WorkflowNodeKind;
  label: string;
  config: Record<string, string | number | boolean>;
  position: { x: number; y: number };
}

export interface WorkflowEdgeDef {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface AutomationWorkflow {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  active: boolean;
  nodes: WorkflowNodeDef[];
  edges: WorkflowEdgeDef[];
  lastRunAt?: string;
}

export interface WorkflowRunLog {
  id: string;
  tenantId: string;
  workflowId: string;
  workflowName: string;
  triggeredBy: string;
  status: "completed" | "awaiting_human_approval" | "halted";
  nodeTraces: Array<{
    nodeId: string;
    label: string;
    kind: WorkflowNodeKind;
    outcome: "executed" | "passed" | "skipped" | "queued_approval";
    detail: string;
  }>;
  sideEffects: string[];
  executedAt: string;
}

export interface IndustryBounty {
  id: string;
  industryTenantId: string;
  industryName: string;
  title: string;
  domain: SkillTaxonomyItem["domain"];
  problemBrief: string;
  rubricCriteria: string[];
  rewardInr: number;
  skillId: string;
  skillName: string;
  fastTrackDriveId?: string;
  status: "open" | "closed";
  createdAt: string;
}

export interface BountySubmission {
  id: string;
  bountyId: string;
  bountyTitle: string;
  studentId: string;
  studentName: string;
  studentTenantId: string;
  solutionSummary: string;
  repoOrArtifactUrl: string;
  codeSnippet?: string;
  rubricScore?: number;
  status: "submitted" | "verified_awarded" | "fast_tracked" | "revision_requested";
  reviewerNote?: string;
  submittedAt: string;
}

export interface EligibilityRulePredicate {
  id: string;
  field: "cgpa" | "backlogs" | "branch" | "verifiedSkill";
  operator: ">=" | "<=" | "in" | "has_verified";
  value: number | string | string[];
  label: string;
}

export interface EligibilityRuleVersion {
  id: string;
  driveId: string;
  version: string;
  publishedBy: string;
  publishedAt: string;
  predicates: EligibilityRulePredicate[];
}

export interface PlacementDrive {
  id: string;
  collegeTenantId: string;
  industryTenantId: string;
  companyName: string;
  roleTitle: string;
  packageLpa: number;
  driveDate: string;
  startTime: string;
  endTime: string;
  venueId: string;
  venueName: string;
  activeRuleVersionId: string;
  status: "upcoming" | "ongoing" | "completed";
}

export interface EligibilityCheckResult {
  eligible: boolean;
  ruleVersionId: string;
  ruleVersion: string;
  snapshot: {
    cgpa: number;
    backlogs: number;
    branch: string;
    verifiedSkills: string[];
  };
  predicateResults: Array<{
    predicateId: string;
    label: string;
    passed: boolean;
    reasonCode: string;
    actualValue: string;
    expectedValue: string;
  }>;
}

export interface DriveApplication {
  id: string;
  driveId: string;
  studentId: string;
  tenantId: string;
  status: "applied" | "shortlisted" | "interviewing" | "offered" | "rejected";
  fastTrackedFromBounty?: boolean;
  eligibilitySnapshot: EligibilityCheckResult;
  appliedAt: string;
}

export interface EligibilityAppeal {
  id: string;
  driveId: string;
  driveTitle: string;
  studentId: string;
  studentName: string;
  tenantId: string;
  ruleVersionId: string;
  reason: string;
  supportingEvidenceUrl?: string;
  status: "pending" | "approved" | "rejected";
  reviewerNote?: string;
  createdAt: string;
}

export interface MockQuestion {
  id: string;
  tenantId: string;
  round: "aptitude" | "coding" | "interview";
  domain: string;
  prompt: string;
  options?: string[];
  correctOptionIndex?: number;
  starterCode?: string;
  testCases?: Array<{ input: string; expected: string; hidden?: boolean }>;
  difficulty: "easy" | "medium" | "hard";
}

export interface MockDriveAttempt {
  id: string;
  tenantId: string;
  studentId: string;
  targetRole: string;
  aptitudeScore: number;
  codingScore: number;
  interviewScore: number;
  overallScore: number;
  diagnosticSummary: string;
  recommendedBountyIds: string[];
  roadmapSteps: Array<{ id: string; title: string; skill: string; status: "todo" | "in_progress" | "done" }>;
  completedAt: string;
}

export type AgentType =
  | "jd_demand_profiler"
  | "placement_risk_forecaster"
  | "clash_free_scheduler"
  | "campus_ops_optimizer";

export interface AgentProposal {
  id: string;
  tenantId: string;
  agentType: AgentType;
  title: string;
  summary: string;
  confidence: number;
  reasonCodes: string[];
  affectedEntityIds: string[];
  recommendedAction: string;
  status: "pending_human_review" | "approved" | "overridden";
  reviewedBy?: string;
  reviewNote?: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface OutreachCampaign {
  id: string;
  tenantId: string;
  title: string;
  recipientCompany: string;
  recipientEmail: string;
  subject: string;
  body: string;
  deliveryMode: "resend_live" | "simulated_tracker";
  status: "sent" | "opened" | "replied";
  replySnippet?: string;
  sentAt: string;
}

export interface ConsentRecord {
  id: string;
  tenantId: string;
  studentId: string;
  purposeKey:
    | "github_ingestion"
    | "recruiter_talent_discovery"
    | "public_skill_passport"
    | "ai_study_mock_copilot"
    | "placement_risk_analytics";
  purposeTitle: string;
  noticeText: string;
  granted: boolean;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  seq: number;
  tenantId: string;
  actorId: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  payload: Record<string, unknown>;
  prevHash: string;
  entryHash: string;
  createdAt: string;
}

export type RoadmapNodeStatus =
  | "not_started"
  | "in_progress"
  | "completed"
  | "verified";

export interface StudentRoadmapProgress {
  studentId: string;
  activeTrackId: string;
  streakDays: number;
  nodeStatuses: Record<string, "not_started" | "in_progress" | "completed">;
  nodeNotes: Record<string, string>;
  updatedAt: string;
}

export interface IndustryTarget {
  id: string;
  industryTenantId: string;
  title: string;
  category: "Hiring" | "Operations" | "Bounties";
  currentValue: number;
  targetValue: number;
  unit: string;
  quarter: string;
  updatedAt: string;
}

export interface HiringTactic {
  id: string;
  industryTenantId: string;
  roleTitle: string;
  sourcingTactic: string;
  mustVerifySignals: string[];
  interviewStages: string[];
  redFlags: string[];
  greenFlags: string[];
  offerPositioning: string;
  updatedAt: string;
}

export interface HirerNote {
  id: string;
  industryTenantId: string;
  authorId: string;
  authorName: string;
  studentId: string;
  studentName: string;
  tag:
    | "Strong Hire"
    | "Follow-Up Needed"
    | "Fast-Track Offer"
    | "Technical Deep-Dive";
  ratings: {
    problemSolving: number;
    codeOwnership: number;
    domainFit: number;
    communication: number;
  };
  note: string;
  createdAt: string;
}

export interface CampusTarget {
  id: string;
  tenantId: string;
  branch: string;
  targetPlacementPct: number;
  currentPlacedPct: number;
  targetVerifiedPct: number;
  season: string;
  updatedAt: string;
}

export interface RecruiterCrmNote {
  id: string;
  tenantId: string;
  companyName: string;
  contactName: string;
  status: "Confirmed" | "In Talks" | "Follow-up Due";
  lastOutreachDate: string;
  nextAction: string;
  note: string;
  updatedAt: string;
}
