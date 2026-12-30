import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { transitionSkillStatus } from "@/lib/engines/skill-graph";

const SubmitLabSchema = z.object({
  courseCode: z.string().min(2),
  title: z.string().min(3),
  summary: z.string().min(10),
  skillId: z.string().min(1),
  grade: z.string().default("A"),
});

export async function POST(request: Request) {
  try {
    const session = await getActiveSession();
    const body = await request.json();
    const parsed = SubmitLabSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid lab submission", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const store = getStore();
    const tax = store.skillTaxonomy.find((t) => t.id === parsed.data.skillId);
    if (!tax) {
      return NextResponse.json({ error: "Unknown skillId" }, { status: 404 });
    }

    const evId = `ev-lab-${Date.now()}`;
    store.skillEvidence.push({
      id: evId,
      tenantId: session.tenant.id,
      studentId: session.profile.id,
      skillId: tax.id,
      sourceType: "academic_lab",
      title: `${parsed.data.courseCode}: ${parsed.data.title}`,
      description: parsed.data.summary,
      proofUrl: `https://orbitbridge.app/artifacts/${evId}`,
      artifactHash: crypto
        .createHash("sha256")
        .update(`${evId}:${parsed.data.title}`)
        .digest("hex")
        .slice(0, 24),
      state: "verified",
      verifiedBy: `${parsed.data.courseCode} Course Faculty`,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 365 * 86400_000).toISOString(),
    });

    const submission = {
      id: `acad-${Date.now()}`,
      tenantId: session.tenant.id,
      studentId: session.profile.id,
      courseCode: parsed.data.courseCode,
      title: parsed.data.title,
      summary: parsed.data.summary,
      skillId: tax.id,
      skillName: tax.name,
      grade: parsed.data.grade,
      evidenceId: evId,
      submittedAt: new Date().toISOString(),
    };
    store.academicSubmissions.unshift(submission);

    const allEv = store.skillEvidence.filter(
      (e) => e.studentId === session.profile.id && e.skillId === tax.id
    );
    const idx = store.studentSkills.findIndex(
      (s) => s.studentId === session.profile.id && s.skillId === tax.id
    );
    if (idx >= 0) {
      store.studentSkills[idx] = transitionSkillStatus(
        store.studentSkills[idx],
        "verified",
        allEv
      );
    } else {
      store.studentSkills.push(
        transitionSkillStatus(
          {
            id: `ss-${session.profile.id}-${tax.id}-${Date.now()}`,
            tenantId: session.tenant.id,
            studentId: session.profile.id,
            skillId: tax.id,
            skillName: tax.name,
            domain: tax.domain,
            status: "claimed",
            proficiency: 84,
            defended: false,
            evidenceIds: [],
          },
          "verified",
          allEv
        )
      );
    }

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: "ACADEMIC_LAB_LINKED_TO_SKILL",
      entityType: "academic_submissions",
      entityId: submission.id,
      payload: { courseCode: parsed.data.courseCode, skillId: tax.id, evidenceId: evId },
    });

    return NextResponse.json({ ok: true, submission, evidenceId: evId });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Lab submit failed" },
      { status: 500 }
    );
  }
}
