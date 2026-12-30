import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import type { AutomationWorkflow } from "@/lib/engines/types";
import { parseJsonBody } from "@/lib/http/parse-json";

const CreateWorkflowSchema = z.object({
  name: z.string().min(4),
  description: z.string().min(6),
  triggerLabel: z.string().min(3),
  conditionLabel: z.string().min(3),
  conditionField: z.string().default("orderCostInr"),
  conditionValue: z.number().default(50000),
  actionLabel: z.string().min(3),
  actionType: z.enum(["create_reorder_po", "fast_track_candidate", "notify_ops"]),
  requiresApproval: z.boolean().default(true),
});

export async function GET() {
  const session = await getActiveSession();
  const store = getStore();
  return NextResponse.json({
    workflows: store.workflows.filter((w) => w.tenantId === session.tenant.id),
    runs: store.workflowRuns.filter((r) => r.tenantId === session.tenant.id),
  });
}

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = CreateWorkflowSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid workflow definition" }, { status: 400 });
  }

  const store = getStore();
  const wf: AutomationWorkflow = {
    id: `wf-${Date.now()}`,
    tenantId: session.tenant.id,
    name: parsed.data.name,
    description: parsed.data.description,
    active: true,
    nodes: [
      {
        id: "n1",
        kind: "trigger" as const,
        label: parsed.data.triggerLabel,
        config: {},
        position: { x: 40, y: 120 },
      },
      {
        id: "n2",
        kind: "condition" as const,
        label: parsed.data.conditionLabel,
        config: {
          field: parsed.data.conditionField,
          operator: ">=",
          value: parsed.data.conditionValue,
        },
        position: { x: 320, y: 120 },
      },
      {
        id: "n3",
        kind: "action" as const,
        label: parsed.data.actionLabel,
        config: {
          actionType: parsed.data.actionType,
          requiresApproval: parsed.data.requiresApproval,
        },
        position: { x: 610, y: 120 },
      },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2", label: "trigger" },
      { id: "e2", source: "n2", target: "n3", label: "true" },
    ],
  };

  store.workflows.unshift(wf);

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "AUTOMATION_WORKFLOW_CREATED",
    entityType: "automation_workflows",
    entityId: wf.id,
    payload: { name: wf.name },
  });

  return NextResponse.json({ ok: true, workflow: wf });
}
