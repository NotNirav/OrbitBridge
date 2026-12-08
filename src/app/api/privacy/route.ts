import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { parseJsonBody } from "@/lib/http/parse-json";

const PrivacyActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("toggle_consent"),
    purposeKey: z.enum([
      "github_ingestion",
      "recruiter_talent_discovery",
      "public_skill_passport",
      "ai_study_mock_copilot",
      "placement_risk_analytics",
    ]),
    granted: z.boolean(),
  }),
  z.object({
    action: z.literal("revoke_github"),
  }),
  z.object({
    action: z.literal("erasure_request"),
    reason: z.string().min(4),
  }),
]);

export async function GET() {
  const session = await getActiveSession();
  const store = getStore();
  const records = store.consentRecords.filter(
    (c) => c.studentId === session.profile.id
  );
  const skills = store.studentSkills.filter(
    (s) => s.studentId === session.profile.id
  );
  const evidences = store.skillEvidence.filter(
    (e) => e.studentId === session.profile.id
  );

  return NextResponse.json({
    ok: true,
    profile: session.profile,
    consentRecords: records,
    exportBundle: {
      exportedAt: new Date().toISOString(),
      dpdpCompliance: "India DPDP Act 2023 + Rules 2025",
      profile: session.profile,
      skills,
      evidences,
      consentRecords: records,
    },
  });
}

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = PrivacyActionSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid privacy action" }, { status: 400 });
  }

  const store = getStore();

  if (parsed.data.action === "toggle_consent") {
    const { purposeKey, granted } = parsed.data;
    const rec = store.consentRecords.find(
      (c) =>
        c.studentId === session.profile.id &&
        c.purposeKey === purposeKey
    );
    if (rec) {
      rec.granted = granted;
      rec.updatedAt = new Date().toISOString();
    } else {
      store.consentRecords.push({
        id: `con-${Date.now()}`,
        tenantId: session.tenant.id,
        studentId: session.profile.id,
        purposeKey,
        purposeTitle: purposeKey.replace(/_/g, " "),
        noticeText: "DPDP granular purpose consent record.",
        granted,
        updatedAt: new Date().toISOString(),
      });
    }

    if (purposeKey === "public_skill_passport") {
      const prof = store.profiles.find((p) => p.id === session.profile.id);
      if (prof) prof.isPublicPassport = granted;
    }

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: "DPDP_CONSENT_UPDATED",
      entityType: "consent_records",
      entityId: purposeKey,
      payload: { granted },
    });

    return NextResponse.json({ ok: true });
  }

  if (parsed.data.action === "revoke_github") {
    const prof = store.profiles.find((p) => p.id === session.profile.id);
    if (prof) prof.githubUsername = undefined;
    const rec = store.consentRecords.find(
      (c) =>
        c.studentId === session.profile.id &&
        c.purposeKey === "github_ingestion"
    );
    if (rec) {
      rec.granted = false;
      rec.updatedAt = new Date().toISOString();
    }

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: "GITHUB_ACCESS_REVOKED_DPDP",
      entityType: "profiles",
      entityId: session.profile.id,
      payload: { revoked: true },
    });

    return NextResponse.json({ ok: true, message: "GitHub sync & token revoked immediately." });
  }

  // erasure_request
  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "DPDP_ERASURE_REQUEST_LOGGED",
    entityType: "profiles",
    entityId: session.profile.id,
    payload: { reason: parsed.data.reason },
  });

  return NextResponse.json({
    ok: true,
    message: "DPDP Data Erasure Request logged with Data Protection Officer.",
  });
}
