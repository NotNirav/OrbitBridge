import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { transitionSkillStatus } from "@/lib/engines/skill-graph";

const ReviewBountySchema = z.object({
  submissionId: z.string().min(1),
  decision: z.enum(["verified_awarded", "fast_tracked", "revision_requested"]),
  rubricScore: z.number().min(0).max(100),
  reviewerNote: z.string().min(3),
});

export async function POST(request: Request) {
  try {
    const session = await getActiveSession();
    const body = await request.json();
    const parsed = ReviewBountySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid review payload" }, { status: 400 });
    }

    const store = getStore();
    const sub = store.bountySubmissions.find((s) => s.id === parsed.data.submissionId);
    if (!sub) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }
    const bounty = store.bounties.find((b) => b.id === sub.bountyId);
    if (!bounty) {
      return NextResponse.json({ error: "Parent bounty not found" }, { status: 404 });
    }

    sub.status = parsed.data.decision;
    sub.rubricScore = parsed.data.rubricScore;
    sub.reviewerNote = parsed.data.reviewerNote;

    if (parsed.data.decision !== "revision_requested") {
      const evId = `ev-bnt-${sub.id}`;
      if (!store.skillEvidence.some((e) => e.id === evId)) {
        store.skillEvidence.push({
          id: evId,
          tenantId: sub.studentTenantId,
          studentId: sub.studentId,
          skillId: bounty.skillId,
          sourceType: "micro_bounty",
          title: `Industry-Verified Micro-Bounty: ${bounty.title}`,
          description: `Scored ${parsed.data.rubricScore}% by ${bounty.industryName}. Note: ${parsed.data.reviewerNote}`,
          proofUrl: sub.repoOrArtifactUrl,
          artifactHash: crypto
            .createHash("sha256")
            .update(`${evId}:${parsed.data.rubricScore}`)
            .digest("hex")
            .slice(0, 24),
          state: "verified",
          verifiedBy: bounty.industryName,
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 365 * 86400_000).toISOString(),
        });
      }

      const tax = store.skillTaxonomy.find((t) => t.id === bounty.skillId);
      if (tax) {
        const allEv = store.skillEvidence.filter(
          (e) => e.studentId === sub.studentId && e.skillId === tax.id
        );
        const idx = store.studentSkills.findIndex(
          (s) => s.studentId === sub.studentId && s.skillId === tax.id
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
                id: `ss-${sub.studentId}-${tax.id}-${Date.now()}`,
                tenantId: sub.studentTenantId,
                studentId: sub.studentId,
                skillId: tax.id,
                skillName: tax.name,
                domain: tax.domain,
                status: "claimed",
                proficiency: parsed.data.rubricScore,
                defended: true,
                evidenceIds: [],
              },
              "verified",
              allEv
            )
          );
        }
      }

      if (parsed.data.decision === "fast_tracked" && bounty.fastTrackDriveId) {
        const alreadyApplied = store.driveApplications.some(
          (a) => a.driveId === bounty.fastTrackDriveId && a.studentId === sub.studentId
        );
        if (!alreadyApplied) {
          store.driveApplications.push({
            id: `app-ft-${Date.now()}`,
            driveId: bounty.fastTrackDriveId,
            studentId: sub.studentId,
            tenantId: sub.studentTenantId,
            status: "shortlisted",
            fastTrackedFromBounty: true,
            eligibilitySnapshot: {
              eligible: true,
              ruleVersionId: "bounty-fast-track",
              ruleVersion: "bounty-verified",
              snapshot: { cgpa: 0, backlogs: 0, branch: "Fast-Tracked", verifiedSkills: [bounty.skillId] },
              predicateResults: [],
            },
            appliedAt: new Date().toISOString(),
          });
        }
      }
    }

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: "BOUNTY_REVIEWED_BY_INDUSTRY",
      entityType: "bounty_submissions",
      entityId: sub.id,
      payload: { decision: parsed.data.decision, rubricScore: parsed.data.rubricScore },
    });

    return NextResponse.json({ ok: true, submission: sub });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Review failed" },
      { status: 500 }
    );
  }
}
