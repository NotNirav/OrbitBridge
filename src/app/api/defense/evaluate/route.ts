import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { evaluateCodeDefenseAnswers } from "@/lib/integrations/gemini";
import { transitionSkillStatus } from "@/lib/engines/skill-graph";
import crypto from "crypto";

const EvaluateDefenseSchema = z.object({
  skillId: z.string().min(1),
  repoName: z.string().min(1),
  codeSnippet: z.string().min(1),
  questions: z.array(
    z.object({
      id: z.string(),
      prompt: z.string(),
      focusArea: z.string(),
      expectedKeywords: z.array(z.string()),
    })
  ).min(1),
  answers: z.array(
    z.object({
      questionId: z.string(),
      answer: z.string(),
    })
  ).min(1),
});

export async function POST(request: Request) {
  try {
    const session = await getActiveSession();
    const body = await request.json();
    const parsed = EvaluateDefenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid defense submission", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const store = getStore();
    const tax = store.skillTaxonomy.find((t) => t.id === parsed.data.skillId);
    if (!tax) {
      return NextResponse.json({ error: "Unknown skill" }, { status: 404 });
    }

    const evalResult = await evaluateCodeDefenseAnswers({
      skillName: tax.name,
      questions: parsed.data.questions,
      answers: parsed.data.answers,
    });

    const defenseId = `def-${Date.now()}`;
    const defenseSession = {
      id: defenseId,
      tenantId: session.tenant.id,
      studentId: session.profile.id,
      skillId: tax.id,
      skillName: tax.name,
      repoName: parsed.data.repoName,
      codeSnippet: parsed.data.codeSnippet,
      questions: parsed.data.questions,
      answers: evalResult.evaluations,
      overallScore: evalResult.overallScore,
      passed: evalResult.passed,
      createdAt: new Date().toISOString(),
    };
    store.codeDefenseSessions.push(defenseSession);

    if (evalResult.passed) {
      const evId = `ev-def-${Date.now()}`;
      store.skillEvidence.push({
        id: evId,
        tenantId: session.tenant.id,
        studentId: session.profile.id,
        skillId: tax.id,
        sourceType: "code_defense",
        title: `AI Code Defense Passed (${evalResult.overallScore}%) — ${parsed.data.repoName}`,
        description: `Authorship verified via 3-question architectural & debugging defense (${evalResult.engine} engine).`,
        proofUrl: `https://orbitbridge.app/passport/${session.profile.handle}#${defenseId}`,
        artifactHash: crypto
          .createHash("sha256")
          .update(`${defenseId}:${evalResult.overallScore}`)
          .digest("hex")
          .slice(0, 24),
        state: "verified",
        verifiedBy: "OrbitBridge Code Defense",
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 365 * 86400_000).toISOString(),
      });

      const allEv = store.skillEvidence.filter(
        (e) => e.studentId === session.profile.id && e.skillId === tax.id
      );
      const idx = store.studentSkills.findIndex(
        (s) => s.studentId === session.profile.id && s.skillId === tax.id
      );
      if (idx >= 0) {
        const transitioned = transitionSkillStatus(
          store.studentSkills[idx],
          "verified",
          allEv
        );
        store.studentSkills[idx] = {
          ...transitioned,
          defended: true,
          proficiency: Math.max(transitioned.proficiency, evalResult.overallScore),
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
            proficiency: evalResult.overallScore,
            defended: true,
            evidenceIds: [],
          },
          "verified",
          allEv
        );
        store.studentSkills.push({ ...created, defended: true });
      }
    }

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: evalResult.passed ? "CODE_DEFENSE_PASSED" : "CODE_DEFENSE_FAILED",
      entityType: "code_defense_sessions",
      entityId: defenseId,
      payload: {
        skillId: tax.id,
        overallScore: evalResult.overallScore,
        passed: evalResult.passed,
      },
    });

    return NextResponse.json({
      ok: true,
      session: defenseSession,
      engine: evalResult.engine,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Defense evaluation failed" },
      { status: 500 }
    );
  }
}
