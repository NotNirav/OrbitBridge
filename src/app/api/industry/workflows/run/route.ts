import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { executeWorkflowDAG } from "@/lib/engines/workflow-engine";

const RunWorkflowSchema = z.object({
  workflowId: z.string().min(1),
  context: z
    .object({
      daysToStockout: z.number().optional(),
      orderCostInr: z.number().optional(),
      rubricScore: z.number().optional(),
      confidence: z.number().optional(),
      sku: z.string().optional(),
      studentName: z.string().optional(),
    })
    .optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getActiveSession();
    const body = await request.json();
    const parsed = RunWorkflowSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid workflow run input" }, { status: 400 });
    }

    const store = getStore();
    const wf = store.workflows.find(
      (w) => w.id === parsed.data.workflowId && w.tenantId === session.tenant.id
    );
    if (!wf) {
      return NextResponse.json({ error: "Workflow not found" }, { status: 404 });
    }

    const runLog = executeWorkflowDAG(
      wf,
      parsed.data.context ?? {
        daysToStockout: 5,
        orderCostInr: 95000,
        rubricScore: 91,
        confidence: 92,
        sku: store.inventoryAssets.find((a) => a.tenantId === session.tenant.id)?.sku ?? "SKU-CRITICAL",
        studentName: "Aarav Sharma",
      },
      session.profile.fullName
    );

    wf.lastRunAt = runLog.executedAt;
    store.workflowRuns.unshift(runLog);

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: "WORKFLOW_DAG_EXECUTED",
      entityType: "workflow_runs",
      entityId: runLog.id,
      payload: {
        workflowId: wf.id,
        status: runLog.status,
        sideEffects: runLog.sideEffects,
      },
    });

    return NextResponse.json({ ok: true, runLog });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Workflow run failed" },
      { status: 500 }
    );
  }
}
