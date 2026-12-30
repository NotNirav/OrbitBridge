import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import type { AgentProposal } from "@/lib/engines/types";
import { parseJsonBody } from "@/lib/http/parse-json";

const RunAgentSchema = z.object({
  agentType: z.enum([
    "jd_demand_profiler",
    "placement_risk_forecaster",
    "clash_free_scheduler",
    "campus_ops_optimizer",
  ]),
});

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = RunAgentSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid agentType" }, { status: 400 });
  }

  const store = getStore();
  const templates: Record<
    AgentProposal["agentType"],
    Omit<AgentProposal, "id" | "tenantId" | "createdAt" | "status">
  > = {
    jd_demand_profiler: {
      agentType: "jd_demand_profiler",
      title: "JD Demand Drift: Docker & AppSec Skills +22% Across Upcoming Drives",
      summary: "Parsed active industry JDs and Micro-Bounties; 11 final-year students have GitHub repos but need Code Defense to unlock shortlists.",
      confidence: 0.9,
      reasonCodes: ["JD_SKILL_DEMAND_SURGE", "EVIDENCE_LINKED_UNDEFENDED"],
      affectedEntityIds: ["sk-docker", "sk-sec"],
      recommendedAction: "Invite 11 students to complete 15-min AI Code Defense before Dec 16 drive.",
    },
    placement_risk_forecaster: {
      agentType: "placement_risk_forecaster",
      title: "Cohort Risk Alert: 6 Students Below 0.80 Branch Readiness Threshold",
      summary: "Mechanical & ECE cohorts have verified CAD/VLSI proof but lack cross-domain SQL/Python analytics proof for hybrid roles.",
      confidence: 0.87,
      reasonCodes: ["CROSS_DOMAIN_GAP", "FOUR_FIFTHS_PROACTIVE_GUARD"],
      affectedEntityIds: ["stu-dev", "stu-kabir"],
      recommendedAction: "Assign Proof-Creating Learning Roadmap + FinGrid Micro-Bounty sprint.",
    },
    clash_free_scheduler: {
      agentType: "clash_free_scheduler",
      title: "Zero-Clash Slot Optimization for Dec 18–20 Drives & Workshops",
      summary: "Audited Auditorium, GPU Lab, and Robotics Bay bookings; recommends shifting Robotics Club meetup by 2 hours to prevent overlap.",
      confidence: 0.94,
      reasonCodes: ["RESOURCE_UTILIZATION_OPTIMIZED", "ZERO_CONFLICT_VERIFIED"],
      affectedEntityIds: ["res-rob", "drv-aero-1"],
      recommendedAction: "Confirm conflict-free slot allocation in Master Calendar.",
    },
    campus_ops_optimizer: {
      agentType: "campus_ops_optimizer",
      title: "Helpdesk SLA Alert: 2 Urgent Lab Software License Tickets",
      summary: "SolidWorks floating licenses & GPU Docker daemon tickets impact upcoming workshop attendance -> skill proof generation.",
      confidence: 0.92,
      reasonCodes: ["URGENT_LAB_SLA_RISK", "EVENT_SKILL_PROOF_DEPENDENCY"],
      affectedEntityIds: ["tkt-1", "tkt-2"],
      recommendedAction: "Escalate license renewal to Campus IT & extend lab hours.",
    },
  };

  const tpl = templates[parsed.data.agentType];
  // Mandatory Human-in-the-Loop Gate: ALWAYS starts as pending_human_review
  const proposal: AgentProposal = {
    id: `ag-prop-${Date.now()}`,
    tenantId: session.tenant.id,
    ...tpl,
    status: "pending_human_review",
    createdAt: new Date().toISOString(),
  };
  store.agentProposals.unshift(proposal);

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: `agent:${parsed.data.agentType}`,
    actorRole: "agent",
    action: "AGENT_PROPOSAL_CREATED",
    entityType: "agent_proposals",
    entityId: proposal.id,
    payload: { agentType: proposal.agentType, status: "pending_human_review" },
  });

  return NextResponse.json({ ok: true, proposal });
}
