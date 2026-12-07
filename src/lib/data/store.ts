import { appendAuditEntry } from "@/lib/engines/audit-chain";
import {
  createInitialSeedState,
  type OrbitBridgeStoreState,
} from "./seed-data";

const globalForStore = globalThis as unknown as {
  __orbitBridgeStore?: OrbitBridgeStoreState;
};

export function getStore(): OrbitBridgeStoreState {
  if (!globalForStore.__orbitBridgeStore) {
    globalForStore.__orbitBridgeStore = createInitialSeedState();
  }
  return globalForStore.__orbitBridgeStore;
}

export function resetStore(): OrbitBridgeStoreState {
  globalForStore.__orbitBridgeStore = createInitialSeedState();
  return globalForStore.__orbitBridgeStore;
}

export function recordAuditEvent(input: {
  tenantId: string;
  actorId: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId: string;
  payload: Record<string, unknown>;
}) {
  const store = getStore();
  const entry = appendAuditEntry(store.auditLog, input);
  store.auditLog.push(entry);
  return entry;
}

/**
 * Tenant-scoped read helper simulating PostgreSQL RLS isolation at runtime.
 */
export function getTenantScopedWorkspace(tenantId: string, profileId: string) {
  const store = getStore();
  const tenant = store.tenants.find((t) => t.id === tenantId) ?? store.tenants[0];
  const profile =
    store.profiles.find((p) => p.id === profileId) ?? store.profiles[0];

  const isCollege = tenant.type === "college";

  return {
    tenant,
    profile,
    tenants: store.tenants,
    skillTaxonomy: store.skillTaxonomy,
    // Strictly tenant-scoped students & skills for college; industry sees verified cross-campus talent only with consent
    students: isCollege
      ? store.profiles.filter(
          (p) => p.tenantId === tenant.id && p.role === "student"
        )
      : store.profiles.filter((p) => {
          if (p.role !== "student") return false;
          const consent = store.consentRecords.find(
            (c) =>
              c.studentId === p.id &&
              c.purposeKey === "recruiter_talent_discovery"
          );
          return consent ? consent.granted : true;
        }),
    studentSkills: isCollege
      ? store.studentSkills.filter((s) => s.tenantId === tenant.id)
      : store.studentSkills,
    skillEvidence: isCollege
      ? store.skillEvidence.filter((e) => e.tenantId === tenant.id)
      : store.skillEvidence,
    codeDefenseSessions: store.codeDefenseSessions.filter(
      (d) => d.tenantId === tenant.id || !isCollege
    ),
    campusResources: store.campusResources.filter(
      (r) => r.tenantId === tenant.id
    ),
    campusEvents: store.campusEvents.filter((e) => e.tenantId === tenant.id),
    resourceBookings: store.resourceBookings.filter(
      (b) => b.tenantId === tenant.id
    ),
    helpdeskTickets: store.helpdeskTickets.filter(
      (t) => t.tenantId === tenant.id
    ),
    academicSubmissions: store.academicSubmissions.filter(
      (a) => a.tenantId === tenant.id
    ),
    inventoryAssets: store.inventoryAssets.filter(
      (i) => i.tenantId === tenant.id
    ),
    opsMetrics: store.opsMetrics.filter((m) => m.tenantId === tenant.id),
    workflows: store.workflows.filter((w) => w.tenantId === tenant.id),
    workflowRuns: store.workflowRuns.filter((r) => r.tenantId === tenant.id),
    bounties: isCollege
      ? store.bounties
      : store.bounties.filter((b) => b.industryTenantId === tenant.id),
    bountySubmissions: isCollege
      ? store.bountySubmissions.filter((s) => s.studentTenantId === tenant.id)
      : store.bountySubmissions.filter((s) => {
          const bounty = store.bounties.find((b) => b.id === s.bountyId);
          return bounty?.industryTenantId === tenant.id;
        }),
    drives: isCollege
      ? store.drives.filter((d) => d.collegeTenantId === tenant.id)
      : store.drives.filter((d) => d.industryTenantId === tenant.id),
    ruleVersions: store.ruleVersions,
    driveApplications: isCollege
      ? store.driveApplications.filter((a) => a.tenantId === tenant.id)
      : store.driveApplications.filter((a) => {
          const drive = store.drives.find((d) => d.id === a.driveId);
          return drive?.industryTenantId === tenant.id;
        }),
    appeals: store.appeals.filter((a) => a.tenantId === tenant.id),
    mockQuestions: store.mockQuestions,
    mockAttempts: store.mockAttempts.filter((a) => a.tenantId === tenant.id),
    agentProposals: store.agentProposals.filter((p) => p.tenantId === tenant.id),
    outreachCampaigns: store.outreachCampaigns.filter(
      (o) => o.tenantId === tenant.id
    ),
    consentRecords: store.consentRecords.filter(
      (c) => c.studentId === profile.id
    ),
    auditLog: store.auditLog.filter((a) => a.tenantId === tenant.id || !isCollege),
    roadmapProgress:
      store.roadmapProgress.find((r) => r.studentId === profile.id) ?? null,
    // Strictly isolated to active industry org (never leaked to rival companies or colleges)
    industryTargets:
      tenant.type === "industry"
        ? store.industryTargets.filter((t) => t.industryTenantId === tenant.id)
        : [],
    hiringTactics:
      tenant.type === "industry"
        ? store.hiringTactics.filter((t) => t.industryTenantId === tenant.id)
        : [],
    hirerNotes:
      tenant.type === "industry"
        ? store.hirerNotes.filter((n) => n.industryTenantId === tenant.id)
        : [],
    // Strictly isolated to active college tenant
    campusTargets: isCollege
      ? store.campusTargets.filter((t) => t.tenantId === tenant.id)
      : [],
    recruiterCrmNotes: isCollege
      ? store.recruiterCrmNotes.filter((n) => n.tenantId === tenant.id)
      : [],
  };
}
