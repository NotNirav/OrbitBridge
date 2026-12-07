import { describe, it, expect } from "vitest";
import { executeWorkflowDAG } from "@/lib/engines/workflow-engine";
import type { AutomationWorkflow } from "@/lib/engines/types";

const sampleWorkflow: AutomationWorkflow = {
  id: "wf-test",
  tenantId: "tenant-nexus",
  name: "Stockout Reorder Workflow",
  description: "Test DAG",
  active: true,
  nodes: [
    { id: "n1", kind: "trigger", label: "Low Inventory", config: {}, position: { x: 0, y: 0 } },
    { id: "n2", kind: "condition", label: "Cost >= 50k", config: { field: "orderCostInr", operator: ">=", value: 50000 }, position: { x: 200, y: 0 } },
    { id: "n3", kind: "action", label: "Create Reorder PO", config: { actionType: "create_reorder_po", requiresApproval: true }, position: { x: 400, y: 0 } },
  ],
  edges: [
    { id: "e1", source: "n1", target: "n2" },
    { id: "e2", source: "n2", target: "n3", label: "true" },
  ],
};

describe("Visual Workflow DAG Engine", () => {
  it("executes trigger -> condition -> action and enforces human approval when configured", () => {
    const run = executeWorkflowDAG(sampleWorkflow, {
      sku: "NX-GPU-H100-NODE",
      orderCostInr: 120000,
    });

    expect(run.status).toBe("awaiting_human_approval");
    expect(run.nodeTraces).toHaveLength(3);
    expect(run.nodeTraces[2].outcome).toBe("queued_approval");
    expect(run.sideEffects[0]).toContain("NX-GPU-H100-NODE");
  });

  it("skips true-branch action when condition fails", () => {
    const run = executeWorkflowDAG(sampleWorkflow, {
      sku: "NX-CABLE",
      orderCostInr: 5000,
    });

    expect(run.status).toBe("completed");
    expect(run.nodeTraces[2].outcome).toBe("skipped");
    expect(run.sideEffects).toHaveLength(0);
  });

  it("throws when a cycle is present in the workflow graph", () => {
    const cyclic: AutomationWorkflow = {
      ...sampleWorkflow,
      edges: [
        { id: "e1", source: "n1", target: "n2" },
        { id: "e2", source: "n2", target: "n1" },
      ],
    };
    expect(() => executeWorkflowDAG(cyclic, {})).toThrow(/Cycle detected/);
  });
});
