import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { transitionSkillStatus } from "@/lib/engines/skill-graph";
import crypto from "crypto";

const EvidenceSchema = z.object({
  skillId: z.string().min(1),
  sourceType: z.enum([
    "github_repo",
    "code_defense",
    "micro_bounty",
    "academic_lab",
    "cad_portfolio",
    "campus_event",
    "certificate",
    "mentor_attestation",
  ]),
  title: z.string().min(3),
  description: z.string().min(5),
  proofUrl: z.string().min(3),
  autoAttestVerified: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getActiveSession();
    const body = await request.json();
    const parsed = EvidenceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid evidence submission", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const store = getStore();
    const tax = store.skillTaxonomy.find((t) => t.id === parsed.data.skillId);
    if (!tax) {
      return NextResponse.json({ error: "Unknown skillId" }, { status: 404 });
    }

    const evId = `ev-${Date.now()}`;
    const isVerified = parsed.data.autoAttestVerified ?? true;
    const newEvidence = {
      id: evId,
      tenantId: session.tenant.id,
      studentId: session.profile.id,
      skillId: tax.id,
      sourceType: parsed.data.sourceType,
      title: parsed.data.title,
      description: parsed.data.description,
      proofUrl: parsed.data.proofUrl,
      artifactHash: crypto
        .createHash("sha256")
        .update(`${evId}:${parsed.data.title}:${parsed.data.proofUrl}`)
        .digest("hex")
        .slice(0, 24),
      state: (isVerified ? "verified" : "pending") as "verified" | "pending",
      verifiedBy: isVerified ? "Faculty / Ecosystem Attestation" : undefined,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 365 * 86400_000).toISOString(),
    };
    store.skillEvidence.push(newEvidence);

    const existingIndex = store.studentSkills.findIndex(
      (s) => s.studentId === session.profile.id && s.skillId === tax.id
    );
    const allEvForSkill = store.skillEvidence.filter(
      (e) => e.studentId === session.profile.id && e.skillId === tax.id
    );

    if (existingIndex >= 0) {
      const updated = transitionSkillStatus(
        store.studentSkills[existingIndex],
        isVerified ? "verified" : "evidence_linked",
        allEvForSkill
      );
      store.studentSkills[existingIndex] = {
        ...updated,
        proficiency: Math.max(updated.proficiency, 82),
      };
    } else {
      const created = transitionSkillStatus(
        {
          id: `ss-${session.profile.id}-${tax.id}-${Date.now()}`,
          tenantId: session.tenant.id,
          studentId: session.profile.id,
          skillId: tax.id,
          skillName: tax.name,
          domain: tax.domain,
          status: "claimed",
          proficiency: 82,
          defended: false,
          evidenceIds: [],
        },
        isVerified ? "verified" : "evidence_linked",
        allEvForSkill
      );
      store.studentSkills.push(created);
    }

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: "SKILL_EVIDENCE_SUBMITTED",
      entityType: "skill_evidence",
      entityId: evId,
      payload: {
        skillId: tax.id,
        sourceType: parsed.data.sourceType,
        state: newEvidence.state,
      },
    });

    return NextResponse.json({ ok: true, evidence: newEvidence });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit evidence" },
      { status: 400 }
    );
  }
}
