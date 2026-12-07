import { NextResponse } from "next/server";
import { getActiveSession } from "@/lib/auth/session";
import { getStore } from "@/lib/data/store";
import { evaluateEligibility } from "@/lib/engines/eligibility";

export async function GET() {
  const session = await getActiveSession();
  const store = getStore();
  const drives = store.drives.filter(
    (d) => d.collegeTenantId === session.tenant.id || d.industryTenantId === session.tenant.id
  );
  const mySkills = store.studentSkills.filter((s) => s.studentId === session.profile.id);

  const enriched = drives.map((drive) => {
    const rule = store.ruleVersions.find((r) => r.id === drive.activeRuleVersionId);
    const check =
      session.profile.role === "student" && rule
        ? evaluateEligibility(session.profile, mySkills, rule)
        : null;
    return {
      drive,
      rule,
      eligibility: check,
    };
  });

  return NextResponse.json({ drives: enriched });
}
