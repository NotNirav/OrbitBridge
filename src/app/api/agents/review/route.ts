import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { parseJsonBody } from "@/lib/http/parse-json";

const ReviewProposalSchema = z.object({
  proposalId: z.string().min(1),
  decision: z.enum(["approved", "overridden"]),
  reviewNote: z.string().min(3),
});

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = ReviewProposalSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Explicit human review note (min 3 chars) is required." },
      { status: 400 }
    );
  }

  const store = getStore();
  const proposal = store.agentProposals.find(
    (p) => p.id === parsed.data.proposalId && p.tenantId === session.tenant.id
  );
  if (!proposal) {
    return NextResponse.json({ error: "Proposal not found" }, { status: 404 });
  }

  proposal.status = parsed.data.decision;
  proposal.reviewedBy = session.profile.fullName;
  proposal.reviewNote = parsed.data.reviewNote;
  proposal.reviewedAt = new Date().toISOString();

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action:
      parsed.data.decision === "approved"
        ? "AGENT_PROPOSAL_APPROVED_BY_HUMAN"
        : "AGENT_PROPOSAL_OVERRIDDEN_BY_HUMAN",
    entityType: "agent_proposals",
    entityId: proposal.id,
    payload: {
      decision: parsed.data.decision,
      reviewNote: parsed.data.reviewNote,
    },
  });

  return NextResponse.json({ ok: true, proposal });
}
