"use client";

import { useMemo, useState } from "react";
import {
  Background,
  Controls,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import { CheckCircle2, Play, Plus, Workflow } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { WorkflowRunLog } from "@/lib/engines/types";

export default function IndustryWorkflowsPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;

  const workflows = ws?.workflows ?? [];
  const [selectedId, setSelectedId] = useState<string>(workflows[0]?.id ?? "");
  const activeWf =
    workflows.find((w) => w.id === selectedId) ?? workflows[0] ?? null;

  // Test-Run Context Controls
  const [orderCostInr, setOrderCostInr] = useState(95000);
  const [rubricScore, setRubricScore] = useState(92);
  const [running, setRunning] = useState(false);
  const [lastRun, setLastRun] = useState<WorkflowRunLog | null>(null);

  // Create Workflow Form
  const [newName, setNewName] = useState("");
  const [newTrigger, setNewTrigger] = useState("SLA Breach Detected");
  const [newCondLabel, setNewCondLabel] = useState("Cost >= INR 25,000?");
  const [newCondVal, setNewCondVal] = useState(25000);
  const [newActionLabel, setNewActionLabel] = useState("Notify Ops + Draft PO");

  const flowData = useMemo(() => {
    if (!activeWf) return { nodes: [], edges: [] };
    const nodes: Node[] = activeWf.nodes.map((n) => ({
      id: n.id,
      position: n.position,
      data: { label: `[${n.kind.toUpperCase()}]\n${n.label}` },
      style: {
        width: 220,
        padding: 12,
        borderRadius: 10,
        fontSize: 11,
        fontWeight: 600,
        border:
          n.kind === "trigger"
            ? "2px solid #2563eb"
            : n.kind === "condition"
              ? "2px solid #d97706"
              : "2px solid #059669",
        background:
          n.kind === "trigger"
            ? "#eff6ff"
            : n.kind === "condition"
              ? "#fffbeb"
              : "#ecfdf5",
      },
    }));
    const edges: Edge[] = activeWf.edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: e.label,
      animated: true,
      style: { stroke: "#475569", strokeWidth: 2 },
    }));
    return { nodes, edges };
  }, [activeWf]);

  async function testRunWorkflow() {
    if (!activeWf) return;
    setRunning(true);
    try {
      const res = await fetch("/api/industry/workflows/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workflowId: activeWf.id,
          context: {
            daysToStockout: 5,
            orderCostInr,
            rubricScore,
            confidence: 92,
            sku: ws?.inventoryAssets[0]?.sku ?? "NX-GPU-H100-NODE",
            studentName: "Aarav Sharma",
          },
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setLastRun(json.runLog);
        await refresh();
        notify(`Workflow executed (${json.runLog.status}) and logged to SHA-256 audit chain!`, "success");
      } else {
        notify(json.error ?? "Workflow execution failed", "error");
      }
    } finally {
      setRunning(false);
    }
  }

  async function createWorkflow(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/industry/workflows", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newName,
        description: `Custom Trigger -> Condition -> Action pipeline`,
        triggerLabel: newTrigger,
        conditionLabel: newCondLabel,
        conditionField: "orderCostInr",
        conditionValue: newCondVal,
        actionLabel: newActionLabel,
        actionType: "create_reorder_po",
        requiresApproval: true,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setNewName("");
      await refresh();
      setSelectedId(json.workflow.id);
      notify("New automation workflow saved to React Flow studio!", "success");
    }
  }

  return (
    <AppShell
      suite="industry"
      title="Visual Workflow Automation Studio (React Flow)"
      subtitle="Connect Operational Triggers -> Conditions -> Actions with step-by-step DAG simulation and mandatory human-approval guardrails."
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Workflow className="h-4 w-4 text-[var(--accent-primary)]" />
                {activeWf?.name ?? "Select Workflow"}
              </CardTitle>
              <CardDescription>{activeWf?.description}</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="w-72">
                <Select
                  value={activeWf?.id ?? ""}
                  onChange={(e) => setSelectedId(e.target.value)}
                >
                  {workflows.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </Select>
              </div>
              <Button onClick={testRunWorkflow} disabled={running || !activeWf} variant="verified">
                <Play className="h-4 w-4" />
                {running ? "Running DAG..." : "Test-Run Workflow"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2 max-w-lg">
              <div className="space-y-1">
                <label className="text-xs font-medium">Simulated Order Cost (INR)</label>
                <Input
                  type="number"
                  value={orderCostInr}
                  onChange={(e) => setOrderCostInr(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Simulated Bounty Rubric (%)</label>
                <Input
                  type="number"
                  value={rubricScore}
                  onChange={(e) => setRubricScore(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="h-[320px] w-full rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden">
              <ReactFlow
                nodes={flowData.nodes}
                edges={flowData.edges}
                fitView
                proOptions={{ hideAttribution: true }}
              >
                <Background />
                <Controls />
              </ReactFlow>
            </div>

            {lastRun && (
              <div className="rounded-[var(--radius-md)] border border-[var(--status-verified-border)] bg-[var(--status-verified-bg)] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold flex items-center gap-1.5 text-[var(--status-verified)]">
                    <CheckCircle2 className="h-4 w-4" />
                    DAG Execution Trace ({lastRun.status})
                  </span>
                  <Badge variant="observed">{lastRun.nodeTraces.length} nodes</Badge>
                </div>
                <div className="grid gap-2 md:grid-cols-3">
                  {lastRun.nodeTraces.map((tr) => (
                    <div key={tr.nodeId} className="rounded bg-white p-2.5 border text-xs space-y-1">
                      <div className="flex items-center justify-between font-semibold">
                        <span>{tr.label}</span>
                        <Badge variant="secondary">{tr.outcome}</Badge>
                      </div>
                      <p className="text-[var(--ink-muted)]">{tr.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Create New Workflow Pipeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-4 w-4 text-[var(--accent-indigo)]" />
              Build New Trigger → Condition → Action Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={createWorkflow} className="grid gap-3 md:grid-cols-6 items-end">
              <div className="space-y-1">
                <label className="text-xs font-medium">Workflow Name</label>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="GPU Threshold Reorder"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Trigger Node</label>
                <Input
                  value={newTrigger}
                  onChange={(e) => setNewTrigger(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Condition Label</label>
                <Input
                  value={newCondLabel}
                  onChange={(e) => setNewCondLabel(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Threshold (INR)</label>
                <Input
                  type="number"
                  value={newCondVal}
                  onChange={(e) => setNewCondVal(Number(e.target.value))}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium">Action Node</label>
                <Input
                  value={newActionLabel}
                  onChange={(e) => setNewActionLabel(e.target.value)}
                  required
                />
              </div>
              <Button type="submit">Save Workflow DAG</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
