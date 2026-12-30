import type {
  AutomationWorkflow,
  WorkflowNodeDef,
  WorkflowRunLog,
} from "./types";

export interface WorkflowRuntimeContext {
  daysToStockout?: number;
  orderCostInr?: number;
  rubricScore?: number;
  confidence?: number;
  sku?: string;
  studentName?: string;
  bountyTitle?: string;
}

function evaluateConditionNode(
  node: WorkflowNodeDef,
  ctx: WorkflowRuntimeContext
): boolean {
  const field = String(node.config.field ?? "confidence");
  const operator = String(node.config.operator ?? ">=");
  const expected = Number(node.config.value ?? 0);
  const actual = Number((ctx as Record<string, unknown>)[field] ?? 0);

  if (operator === ">=") return actual >= expected;
  if (operator === "<=") return actual <= expected;
  if (operator === ">") return actual > expected;
  if (operator === "<") return actual < expected;
  return actual === expected;
}

export function executeWorkflowDAG(
  workflow: AutomationWorkflow,
  ctx: WorkflowRuntimeContext,
  triggeredBy: string = "manual_test_run"
): WorkflowRunLog {
  const nodeMap = new Map(workflow.nodes.map((n) => [n.id, n]));
  const inDegree = new Map<string, number>();
  const adjacency = new Map<string, Array<{ to: string; label?: string }>>();

  workflow.nodes.forEach((n) => {
    inDegree.set(n.id, 0);
    adjacency.set(n.id, []);
  });

  workflow.edges.forEach((e) => {
    inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1);
    adjacency.get(e.source)?.push({ to: e.target, label: e.label });
  });

  const queue: string[] = [];
  const rootNodeIds: string[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) {
      queue.push(id);
      rootNodeIds.push(id);
    }
  }

  const orderedIds: string[] = [];
  while (queue.length > 0) {
    const id = queue.shift()!;
    orderedIds.push(id);
    for (const edge of adjacency.get(id) ?? []) {
      const nextDeg = (inDegree.get(edge.to) ?? 1) - 1;
      inDegree.set(edge.to, nextDeg);
      if (nextDeg === 0) queue.push(edge.to);
    }
  }

  if (orderedIds.length !== workflow.nodes.length) {
    throw new Error(`Cycle detected in workflow DAG '${workflow.name}'.`);
  }

  const activeSet = new Set<string>(rootNodeIds);
  workflow.nodes
    .filter((n) => n.kind === "trigger")
    .forEach((n) => activeSet.add(n.id));

  const nodeTraces: WorkflowRunLog["nodeTraces"] = [];
  const sideEffects: string[] = [];
  let awaitingHumanApproval = false;

  for (const id of orderedIds) {
    const node = nodeMap.get(id)!;
    if (!activeSet.has(id) && node.kind !== "trigger") {
      nodeTraces.push({
        nodeId: node.id,
        label: node.label,
        kind: node.kind,
        outcome: "skipped",
        detail: "Skipped because upstream branch condition evaluated false.",
      });
      continue;
    }

    if (node.kind === "trigger") {
      nodeTraces.push({
        nodeId: node.id,
        label: node.label,
        kind: "trigger",
        outcome: "executed",
        detail: `Trigger fired (${JSON.stringify(ctx)})`,
      });
      (adjacency.get(id) ?? []).forEach((e) => activeSet.add(e.to));
    } else if (node.kind === "condition") {
      const passed = evaluateConditionNode(node, ctx);
      nodeTraces.push({
        nodeId: node.id,
        label: node.label,
        kind: "condition",
        outcome: passed ? "passed" : "skipped",
        detail: passed
          ? `Condition passed (${String(node.config.field)} ${String(node.config.operator)} ${String(node.config.value)})`
          : `Condition false — halting 'true' downstream actions`,
      });
      (adjacency.get(id) ?? []).forEach((e) => {
        if (passed || e.label === "always" || e.label === "false") {
          if (e.label === "false" && passed) return;
          activeSet.add(e.to);
        }
      });
    } else {
      const requiresApproval = Boolean(node.config.requiresApproval);
      if (requiresApproval) {
        awaitingHumanApproval = true;
      }
      const actionType = String(node.config.actionType ?? "notify_ops");
      const effectDesc =
        actionType === "create_reorder_po"
          ? `Drafted Reorder PO for ${ctx.sku ?? "critical SKU"} (Est. INR ${(ctx.orderCostInr ?? 50000).toLocaleString("en-IN")}) -> queued for Human Approval`
          : actionType === "fast_track_candidate"
            ? `Fast-tracked ${ctx.studentName ?? "verified candidate"} to Drive Shortlist with Industry-Verified badge`
            : `Dispatched Ops Alert for ${ctx.sku ?? ctx.bountyTitle ?? "ecosystem event"}`;
      sideEffects.push(effectDesc);
      nodeTraces.push({
        nodeId: node.id,
        label: node.label,
        kind: "action",
        outcome: requiresApproval ? "queued_approval" : "executed",
        detail: effectDesc,
      });
      (adjacency.get(id) ?? []).forEach((e) => activeSet.add(e.to));
    }
  }

  return {
    id: `wfrun-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    tenantId: workflow.tenantId,
    workflowId: workflow.id,
    workflowName: workflow.name,
    triggeredBy,
    status: awaitingHumanApproval ? "awaiting_human_approval" : "completed",
    nodeTraces,
    sideEffects,
    executedAt: new Date().toISOString(),
  };
}
