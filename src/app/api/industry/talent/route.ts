import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { matchStudentsToRequirements } from "@/lib/engines/matcher";
import { parseJsonBody } from "@/lib/http/parse-json";

const TalentActionSchema = z.object({
  driveId: z.string().min(1),
  studentId: z.string().min(1),
  status: z.enum(["shortlisted", "interviewing", "offered", "rejected"]),
});

export async function GET(request: Request) {
  await getActiveSession();
  const { searchParams } = new URL(request.url);
  const skillsParam = searchParams.get("skills") ?? "";
  const rawMinCgpa = Number(searchParams.get("minCgpa") ?? "0");
  const minCgpa = Number.isFinite(rawMinCgpa)
    ? Math.max(0, Math.min(10, rawMinCgpa))
    : 0;
  const requiredSkillIds = skillsParam
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const store = getStore();
  // Respect DPDP recruiter_talent_discovery consent
  const consentedStudents = store.profiles.filter((p) => {
    if (p.role !== "student") return false;
    const consent = store.consentRecords.find(
      (c) =>
        c.studentId === p.id &&
        c.purposeKey === "recruiter_talent_discovery"
    );
    return consent ? consent.granted : true;
  });

  const matches = matchStudentsToRequirements({
    students: consentedStudents,
    studentSkills: store.studentSkills,
    skillEvidence: store.skillEvidence,
    bountySubmissions: store.bountySubmissions,
    requiredSkillIds,
    minCgpa,
  });

  return NextResponse.json({ ok: true, matches });
}

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = TalentActionSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid talent status update" }, { status: 400 });
  }

  const store = getStore();
  const student = store.profiles.find((p) => p.id === parsed.data.studentId);
  if (!student) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }

  const existing = store.driveApplications.find(
    (a) =>
      a.driveId === parsed.data.driveId &&
      a.studentId === parsed.data.studentId
  );
  if (existing) {
    existing.status = parsed.data.status;
  } else {
    store.driveApplications.push({
      id: `app-ind-${Date.now()}`,
      driveId: parsed.data.driveId,
      studentId: parsed.data.studentId,
      tenantId: student.tenantId,
      status: parsed.data.status,
      eligibilitySnapshot: {
        eligible: true,
        ruleVersionId: "industry-explainable-match",
        ruleVersion: "v1.0",
        snapshot: {
          cgpa: student.cgpa ?? 0,
          backlogs: student.backlogs ?? 0,
          branch: student.branch ?? "General",
          verifiedSkills: [],
        },
        predicateResults: [],
      },
      appliedAt: new Date().toISOString(),
    });
  }

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: `CANDIDATE_STATUS_${parsed.data.status.toUpperCase()}`,
    entityType: "drive_applications",
    entityId: `${parsed.data.driveId}:${parsed.data.studentId}`,
    payload: { status: parsed.data.status, studentName: student.fullName },
  });

  return NextResponse.json({ ok: true });
}
