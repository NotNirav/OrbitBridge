import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { parseJsonBody } from "@/lib/http/parse-json";

const CreateAppealSchema = z.object({
  driveId: z.string().min(1),
  reason: z.string().min(10),
  supportingEvidenceUrl: z.string().optional(),
});

const ResolveAppealSchema = z.object({
  appealId: z.string().min(1),
  status: z.enum(["approved", "rejected"]),
  reviewerNote: z.string().min(3),
});

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = CreateAppealSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Provide appeal reason (min 10 chars)" }, { status: 400 });
  }

  const store = getStore();
  const drive = store.drives.find((d) => d.id === parsed.data.driveId);
  if (!drive) {
    return NextResponse.json({ error: "Drive not found" }, { status: 404 });
  }

  const appeal = {
    id: `apl-${Date.now()}`,
    driveId: drive.id,
    driveTitle: `${drive.companyName} · ${drive.roleTitle}`,
    studentId: session.profile.id,
    studentName: session.profile.fullName,
    tenantId: session.tenant.id,
    ruleVersionId: drive.activeRuleVersionId,
    reason: parsed.data.reason,
    supportingEvidenceUrl: parsed.data.supportingEvidenceUrl,
    status: "pending" as const,
    createdAt: new Date().toISOString(),
  };
  store.appeals.unshift(appeal);

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "ELIGIBILITY_APPEAL_SUBMITTED",
    entityType: "eligibility_appeals",
    entityId: appeal.id,
    payload: { driveId: drive.id, ruleVersionId: drive.activeRuleVersionId },
  });

  return NextResponse.json({ ok: true, appeal });
}

export async function PATCH(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = ResolveAppealSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid appeal decision" }, { status: 400 });
  }

  const store = getStore();
  const appeal = store.appeals.find(
    (a) => a.id === parsed.data.appealId && a.tenantId === session.tenant.id
  );
  if (!appeal) {
    return NextResponse.json({ error: "Appeal not found" }, { status: 404 });
  }

  appeal.status = parsed.data.status;
  appeal.reviewerNote = parsed.data.reviewerNote;

  if (parsed.data.status === "approved") {
    const exists = store.driveApplications.some(
      (a) => a.driveId === appeal.driveId && a.studentId === appeal.studentId
    );
    if (!exists) {
      store.driveApplications.push({
        id: `app-apl-${Date.now()}`,
        driveId: appeal.driveId,
        studentId: appeal.studentId,
        tenantId: appeal.tenantId,
        status: "shortlisted",
        eligibilitySnapshot: {
          eligible: true,
          ruleVersionId: appeal.ruleVersionId,
          ruleVersion: "appeal-approved",
          snapshot: { cgpa: 0, backlogs: 0, branch: "Appeal Override", verifiedSkills: [] },
          predicateResults: [],
        },
        appliedAt: new Date().toISOString(),
      });
    }
  }

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "ELIGIBILITY_APPEAL_DECIDED",
    entityType: "eligibility_appeals",
    entityId: appeal.id,
    payload: { status: appeal.status, note: appeal.reviewerNote },
  });

  return NextResponse.json({ ok: true, appeal });
}
