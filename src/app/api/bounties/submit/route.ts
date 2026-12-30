import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { parseJsonBody } from "@/lib/http/parse-json";

const SubmitBountySchema = z.object({
  bountyId: z.string().min(1),
  solutionSummary: z.string().min(10),
  repoOrArtifactUrl: z.string().min(3),
  codeSnippet: z.string().optional(),
});

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = SubmitBountySchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid bounty submission", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const store = getStore();
  const bounty = store.bounties.find((b) => b.id === parsed.data.bountyId);
  if (!bounty) {
    return NextResponse.json({ error: "Bounty not found" }, { status: 404 });
  }

  const sub = {
    id: `bsub-${Date.now()}`,
    bountyId: bounty.id,
    bountyTitle: bounty.title,
    studentId: session.profile.id,
    studentName: session.profile.fullName,
    studentTenantId: session.tenant.id,
    solutionSummary: parsed.data.solutionSummary,
    repoOrArtifactUrl: parsed.data.repoOrArtifactUrl,
    codeSnippet: parsed.data.codeSnippet,
    rubricScore: 88,
    status: "submitted" as const,
    submittedAt: new Date().toISOString(),
  };
  store.bountySubmissions.unshift(sub);

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "BOUNTY_SOLUTION_SUBMITTED",
    entityType: "bounty_submissions",
    entityId: sub.id,
    payload: { bountyId: bounty.id },
  });

  return NextResponse.json({ ok: true, submission: sub });
}
