import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { parseJsonBody } from "@/lib/http/parse-json";

const PublishRuleSchema = z.object({
  driveId: z.string().min(1),
  minCgpa: z.number().min(0).max(10),
  maxBacklogs: z.number().min(0).max(10),
  requiredSkillId: z.string().min(1),
});

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = PublishRuleSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid rule parameters" }, { status: 400 });
  }

  const store = getStore();
  const drive = store.drives.find((d) => d.id === parsed.data.driveId);
  if (!drive) {
    return NextResponse.json({ error: "Drive not found" }, { status: 404 });
  }

  const existingCount = store.ruleVersions.filter((r) => r.driveId === drive.id).length;
  const nextVersion = `v1.${existingCount + 1}`;
  const tax = store.skillTaxonomy.find((t) => t.id === parsed.data.requiredSkillId);

  const newRule = {
    id: `rv-${drive.id}-${nextVersion}-${Date.now()}`,
    driveId: drive.id,
    version: nextVersion,
    publishedBy: session.profile.fullName,
    publishedAt: new Date().toISOString(),
    predicates: [
      {
        id: "p-cgpa",
        field: "cgpa" as const,
        operator: ">=" as const,
        value: parsed.data.minCgpa,
        label: `Minimum CGPA >= ${parsed.data.minCgpa}`,
      },
      {
        id: "p-backlogs",
        field: "backlogs" as const,
        operator: "<=" as const,
        value: parsed.data.maxBacklogs,
        label: `Active Backlogs <= ${parsed.data.maxBacklogs}`,
      },
      {
        id: "p-skill",
        field: "verifiedSkill" as const,
        operator: "has_verified" as const,
        value: parsed.data.requiredSkillId,
        label: `Verified Skill: ${tax?.name ?? parsed.data.requiredSkillId}`,
      },
    ],
  };

  store.ruleVersions.push(newRule);
  drive.activeRuleVersionId = newRule.id;

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "ELIGIBILITY_RULE_VERSION_PUBLISHED",
    entityType: "eligibility_rule_versions",
    entityId: newRule.id,
    payload: { driveId: drive.id, version: nextVersion, minCgpa: parsed.data.minCgpa },
  });

  return NextResponse.json({ ok: true, rule: newRule });
}
