import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { parseJsonBody } from "@/lib/http/parse-json";

const CompleteMockSchema = z.object({
  targetRole: z.string().min(2),
  aptitudeScore: z.number().min(0).max(100),
  codingScore: z.number().min(0).max(100),
  interviewScore: z.number().min(0).max(100),
});

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = CompleteMockSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid scores" }, { status: 400 });
  }

  const store = getStore();
  const overallScore = Math.round(
    parsed.data.aptitudeScore * 0.25 +
      parsed.data.codingScore * 0.45 +
      parsed.data.interviewScore * 0.3
  );

  const recommendedBountyIds = store.bounties.slice(0, 2).map((b) => b.id);
  const attempt = {
    id: `ma-${Date.now()}`,
    tenantId: session.tenant.id,
    studentId: session.profile.id,
    targetRole: parsed.data.targetRole,
    aptitudeScore: parsed.data.aptitudeScore,
    codingScore: parsed.data.codingScore,
    interviewScore: parsed.data.interviewScore,
    overallScore,
    diagnosticSummary:
      overallScore >= 80
        ? `Ready for fast-track industry sprints (${overallScore}%). Complete linked Micro-Bounties to earn Industry-Verified Proof.`
        : `Focus on closing verified proof gaps (${overallScore}%). Recommended: complete AI Code Defense and 1 Micro-Bounty.`,
    recommendedBountyIds,
    roadmapSteps: [
      { id: "rm-1", title: "Pass 3-Round Mock Drive Baseline", skill: "Core Systems", status: "done" as const },
      { id: "rm-2", title: "Verify Primary Stack via AI Code Defense", skill: "TypeScript & Node.js", status: "in_progress" as const },
      { id: "rm-3", title: "Solve Linked Industry Micro-Bounty", skill: "Production Sprint", status: "todo" as const },
    ],
    completedAt: new Date().toISOString(),
  };
  store.mockAttempts.unshift(attempt);

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "MOCK_DRIVE_COMPLETED",
    entityType: "mock_drive_attempts",
    entityId: attempt.id,
    payload: { overallScore, targetRole: parsed.data.targetRole },
  });

  return NextResponse.json({ ok: true, attempt });
}
