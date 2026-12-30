import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { ingestGitHubProfile } from "@/lib/integrations/github";
import { checkRateLimit } from "@/lib/security/rate-limit";

const IngestSchema = z.object({
  username: z.string().min(1).max(60),
});

export async function POST(request: Request) {
  try {
    const session = await getActiveSession();
    const rl = checkRateLimit(`gh:${session.profile.id}`, 15, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded for GitHub ingestion. Try again shortly." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = IngestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid GitHub username", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const store = getStore();
    // Respect DPDP consent for github_ingestion
    const ghConsent = store.consentRecords.find(
      (c) =>
        c.studentId === session.profile.id &&
        c.purposeKey === "github_ingestion"
    );
    if (ghConsent && !ghConsent.granted) {
      return NextResponse.json(
        {
          error:
            "DPDP Consent Revoked: Enable 'Public GitHub Repository Ingestion' in /student/privacy before syncing.",
        },
        { status: 403 }
      );
    }

    const report = await ingestGitHubProfile(parsed.data.username);

    // Update student githubUsername
    const profile = store.profiles.find((p) => p.id === session.profile.id);
    if (profile) {
      profile.githubUsername = report.username;
    }

    // Create evidence-linked skills for detected languages
    const createdEvidenceIds: string[] = [];
    report.detectedLanguages.forEach((lang) => {
      const tax = store.skillTaxonomy.find((t) => t.id === lang.mappedSkillId);
      if (!tax) return;

      const evId = `ev-gh-${session.profile.id}-${tax.id}-${Date.now()}`;
      createdEvidenceIds.push(evId);
      store.skillEvidence.push({
        id: evId,
        tenantId: session.tenant.id,
        studentId: session.profile.id,
        skillId: tax.id,
        sourceType: "github_repo",
        title: `GitHub ${lang.language} Analysis (@${report.username})`,
        description: `Ingested ${lang.repoCount} public ${lang.language} repo(s); commit coherence ${report.commitCoherenceScore}/100 (zero AI-detector %).`,
        proofUrl: `https://github.com/${report.username}`,
        artifactHash: `gh-${report.username}-${lang.language}`,
        state: "verified",
        verifiedBy: "GitHub REST API v3",
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 365 * 86400_000).toISOString(),
      });

      const existingSkill = store.studentSkills.find(
        (s) => s.studentId === session.profile.id && s.skillId === tax.id
      );
      if (existingSkill) {
        existingSkill.evidenceIds = Array.from(
          new Set([...existingSkill.evidenceIds, evId])
        );
        if (existingSkill.status === "claimed" || existingSkill.status === "observed") {
          existingSkill.status = "evidence_linked";
        }
        existingSkill.proficiency = Math.max(
          existingSkill.proficiency,
          Math.min(92, 65 + lang.repoCount * 8)
        );
      } else {
        store.studentSkills.push({
          id: `ss-${session.profile.id}-${tax.id}-${Date.now()}`,
          tenantId: session.tenant.id,
          studentId: session.profile.id,
          skillId: tax.id,
          skillName: tax.name,
          domain: tax.domain,
          status: "evidence_linked",
          proficiency: Math.min(92, 65 + lang.repoCount * 8),
          defended: false,
          evidenceIds: [evId],
        });
      }
    });

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: "GITHUB_INGESTED",
      entityType: "skill_evidence",
      entityId: createdEvidenceIds[0] ?? report.username,
      payload: {
        username: report.username,
        source: report.source,
        commitCoherenceScore: report.commitCoherenceScore,
      },
    });

    return NextResponse.json({ ok: true, report });
  } catch {
    return NextResponse.json({ error: "GitHub ingest failed" }, { status: 500 });
  }
}
