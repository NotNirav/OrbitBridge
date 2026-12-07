import type {
  EligibilityCheckResult,
  EligibilityRuleVersion,
  Profile,
  StudentSkill,
} from "./types";

export function evaluateEligibility(
  student: Profile,
  studentSkills: StudentSkill[],
  ruleVersion: EligibilityRuleVersion
): EligibilityCheckResult {
  const cgpa = student.cgpa ?? 0;
  const backlogs = student.backlogs ?? 0;
  const branch = student.branch ?? "General";
  const verifiedSkills = studentSkills
    .filter((s) => s.studentId === student.id && s.status === "verified")
    .map((s) => s.skillId);

  const predicateResults = ruleVersion.predicates.map((pred) => {
    if (pred.field === "cgpa" && pred.operator === ">=") {
      const target = Number(pred.value);
      const passed = cgpa >= target;
      return {
        predicateId: pred.id,
        label: pred.label,
        passed,
        reasonCode: passed ? "PASS_CGPA_MET" : "FAIL_CGPA_BELOW_CUTOFF",
        actualValue: cgpa.toFixed(2),
        expectedValue: `>= ${target.toFixed(2)}`,
      };
    }

    if (pred.field === "backlogs" && pred.operator === "<=") {
      const target = Number(pred.value);
      const passed = backlogs <= target;
      return {
        predicateId: pred.id,
        label: pred.label,
        passed,
        reasonCode: passed ? "PASS_BACKLOGS_WITHIN_LIMIT" : "FAIL_ACTIVE_BACKLOGS",
        actualValue: String(backlogs),
        expectedValue: `<= ${target}`,
      };
    }

    if (pred.field === "branch" && pred.operator === "in") {
      const allowed = Array.isArray(pred.value)
        ? pred.value
        : [String(pred.value)];
      const passed = allowed.includes(branch);
      return {
        predicateId: pred.id,
        label: pred.label,
        passed,
        reasonCode: passed ? "PASS_BRANCH_ELIGIBLE" : "FAIL_BRANCH_EXCLUDED",
        actualValue: branch,
        expectedValue: allowed.join(", "),
      };
    }

    // verifiedSkill check
    const requiredSkillId = String(pred.value);
    const passed = verifiedSkills.includes(requiredSkillId);
    return {
      predicateId: pred.id,
      label: pred.label,
      passed,
      reasonCode: passed
        ? "PASS_VERIFIED_SKILL_PRESENT"
        : "FAIL_MISSING_VERIFIED_SKILL",
      actualValue: passed ? "Verified" : "Not Verified",
      expectedValue: requiredSkillId,
    };
  });

  return {
    eligible: predicateResults.every((r) => r.passed),
    ruleVersionId: ruleVersion.id,
    ruleVersion: ruleVersion.version,
    snapshot: {
      cgpa,
      backlogs,
      branch,
      verifiedSkills,
    },
    predicateResults,
  };
}
