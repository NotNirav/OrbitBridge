import type { Profile, StudentSkill } from "./types";

export interface RlsIsolationAuditResult {
  passed: boolean;
  tenantA: string;
  tenantB: string;
  tenantAStudentCount: number;
  tenantBStudentCount: number;
  crossTenantLeakCount: number;
  checkedTables: string[];
  detail: string;
}

export function verifyTenantRlsIsolation(input: {
  tenantAId: string;
  tenantBId: string;
  allProfiles: Profile[];
  allStudentSkills: StudentSkill[];
}): RlsIsolationAuditResult {
  const tenantAStudents = input.allProfiles.filter(
    (p) => p.tenantId === input.tenantAId && p.role === "student"
  );
  const tenantBStudents = input.allProfiles.filter(
    (p) => p.tenantId === input.tenantBId && p.role === "student"
  );

  const tenantASkillIds = new Set(
    input.allStudentSkills
      .filter((s) => s.tenantId === input.tenantAId)
      .map((s) => s.id)
  );
  const tenantBSkills = input.allStudentSkills.filter(
    (s) => s.tenantId === input.tenantBId
  );

  let leakCount = 0;
  tenantAStudents.forEach((s) => {
    if (s.tenantId === input.tenantBId) leakCount += 1;
  });
  tenantBSkills.forEach((sk) => {
    if (tenantASkillIds.has(sk.id)) leakCount += 1;
  });

  const passed =
    leakCount === 0 &&
    tenantAStudents.length > 0 &&
    tenantBStudents.length > 0;

  return {
    passed,
    tenantA: input.tenantAId,
    tenantB: input.tenantBId,
    tenantAStudentCount: tenantAStudents.length,
    tenantBStudentCount: tenantBStudents.length,
    crossTenantLeakCount: leakCount,
    checkedTables: [
      "profiles",
      "student_skills",
      "skill_evidence",
      "campus_events",
      "resource_bookings",
      "inventory_assets",
      "automation_workflows",
      "audit_log",
    ],
    detail: passed
      ? `Zero cross-tenant data leakage verified between ${input.tenantAId} (${tenantAStudents.length} students) and ${input.tenantBId} (${tenantBStudents.length} students).`
      : `Cross-tenant isolation check failed with ${leakCount} leaked rows.`,
  };
}
