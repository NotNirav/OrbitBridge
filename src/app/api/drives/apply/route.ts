import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { evaluateEligibility } from "@/lib/engines/eligibility";
import { parseJsonBody } from "@/lib/http/parse-json";

const ApplySchema = z.object({
  driveId: z.string().min(1),
});

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = ApplySchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid driveId" }, { status: 400 });
  }

  const store = getStore();
  const drive = store.drives.find((d) => d.id === parsed.data.driveId);
  if (!drive) {
    return NextResponse.json({ error: "Drive not found" }, { status: 404 });
  }
  const rule = store.ruleVersions.find((r) => r.id === drive.activeRuleVersionId);
  if (!rule) {
    return NextResponse.json({ error: "Active rule version missing" }, { status: 404 });
  }

  const mySkills = store.studentSkills.filter((s) => s.studentId === session.profile.id);
  const decision = evaluateEligibility(session.profile, mySkills, rule);
  if (!decision.eligible) {
    return NextResponse.json(
      {
        error: "Student failed one or more eligibility predicates. Submit an appeal if eligible for review.",
        decision,
      },
      { status: 422 }
    );
  }

  if (!store.driveApplications.some((a) => a.driveId === drive.id && a.studentId === session.profile.id)) {
    store.driveApplications.push({
      id: `app-${Date.now()}`,
      driveId: drive.id,
      studentId: session.profile.id,
      tenantId: session.tenant.id,
      status: "applied",
      eligibilitySnapshot: decision,
      appliedAt: new Date().toISOString(),
    });
  }

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "DRIVE_APPLICATION_SUBMITTED",
    entityType: "drive_applications",
    entityId: drive.id,
    payload: { ruleVersionId: rule.id, eligible: true },
  });

  return NextResponse.json({ ok: true, decision });
}
