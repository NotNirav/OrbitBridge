import { describe, it, expect } from "vitest";
import { evaluateEligibility } from "@/lib/engines/eligibility";
import type { EligibilityRuleVersion, Profile, StudentSkill } from "@/lib/engines/types";

const ruleV11: EligibilityRuleVersion = {
  id: "rv-1",
  driveId: "drv-1",
  version: "v1.1",
  publishedBy: "Dr. Kavita Rao",
  publishedAt: "2026-11-25T10:00:00.000Z",
  predicates: [
    { id: "p1", field: "cgpa", operator: ">=", value: 7.5, label: "Min CGPA 7.5" },
    { id: "p2", field: "backlogs", operator: "<=", value: 0, label: "Zero Backlogs" },
    { id: "p3", field: "branch", operator: "in", value: ["CSE", "ECE"], label: "CSE/ECE" },
    { id: "p4", field: "verifiedSkill", operator: "has_verified", value: "sk-ts", label: "Verified TS" },
  ],
};

const studentPass: Profile = {
  id: "stu-a",
  tenantId: "tenant-apex",
  role: "student",
  fullName: "Aarav Sharma",
  handle: "aarav",
  email: "aarav@apextech.edu",
  branch: "CSE",
  cgpa: 8.74,
  backlogs: 0,
};

const studentFail: Profile = {
  ...studentPass,
  id: "stu-b",
  cgpa: 7.1,
  backlogs: 1,
  branch: "Mechanical",
};

describe("Versioned Eligibility Engine", () => {
  it("passes eligible student and captures reproducible ruleVersion + input snapshot", () => {
    const skills: StudentSkill[] = [
      {
        id: "ss-1",
        tenantId: "tenant-apex",
        studentId: "stu-a",
        skillId: "sk-ts",
        skillName: "TypeScript & Node.js",
        domain: "CS",
        status: "verified",
        proficiency: 90,
        defended: true,
        evidenceIds: ["ev-1"],
      },
    ];

    const res = evaluateEligibility(studentPass, skills, ruleV11);
    expect(res.eligible).toBe(true);
    expect(res.ruleVersion).toBe("v1.1");
    expect(res.snapshot.cgpa).toBe(8.74);
    expect(res.predicateResults.every((p) => p.passed)).toBe(true);
  });

  it("produces explicit failure reason codes for every failed predicate", () => {
    const res = evaluateEligibility(studentFail, [], ruleV11);
    expect(res.eligible).toBe(false);
    const failedCodes = res.predicateResults.filter((p) => !p.passed).map((p) => p.reasonCode);
    expect(failedCodes).toEqual([
      "FAIL_CGPA_BELOW_CUTOFF",
      "FAIL_ACTIVE_BACKLOGS",
      "FAIL_BRANCH_EXCLUDED",
      "FAIL_MISSING_VERIFIED_SKILL",
    ]);
  });
});
