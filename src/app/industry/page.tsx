"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  Cpu,
  Lightbulb,
  PackageCheck,
  Workflow,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { analyzeInventoryPortfolio } from "@/lib/engines/inventory-forecast";
import {
  GradientInsightCard,
  StageFunnelCard,
  StripedProgress,
} from "@/components/dashboard/bento-widgets";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrencyINR } from "@/lib/utils";

export default function IndustryOpsPage() {
  const { data, refresh, notify, setCommandOpen } = useAppWorkspace();
  const ws = data?.workspace;
  const tenant = data?.session.tenant;

  const inventoryAnalysis = useMemo(
    () => analyzeInventoryPortfolio(ws?.inventoryAssets ?? []),
    [ws?.inventoryAssets]
  );

  const latestOps =
    ws?.opsMetrics[ws.opsMetrics.length - 1] ?? {
      efficiencyScore: 89,
      sprintVelocity: 58,
      workforceReadinessPct: 85,
      slaCompliancePct: 97,
      revenueImpactLakhs: 169,
    };

  async function triggerInventoryAction(
    action: "reorder_po" | "convert_to_bounty",
    assetId: string
  ) {
    try {
      const res = await fetch("/api/industry/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, assetId }),
      });
      const json = await res.json();
      if (res.ok) {
        await refresh();
        notify(json.message ?? "Action executed.", "success");
      } else {
        notify(json.error ?? "Action failed", "error");
      }
    } catch {
      notify("Network error while executing inventory action.", "error");
    }
  }

  const healthySkus = Math.max(
    0,
    inventoryAnalysis.forecasts.length -
      inventoryAnalysis.criticalCount -
      inventoryAnalysis.warningCount
  );
  const stockHealthPct =
    inventoryAnalysis.forecasts.length > 0
      ? Math.round((healthySkus / inventoryAnalysis.forecasts.length) * 100)
      : 100;

  return (
    <AppShell
      suite="industry"
      title="Industry operations overview"
      subtitle={`Monitor live operational KPIs, detect inventory stockout anomalies, and convert bottlenecks into campus sprints for ${tenant?.name ?? "your organization"}.`}
    >
      <div className="space-y-6">
        {/* Row 1: Zentra Bento Hero (8-col Ops Pipeline + 4-col Striped Summary) */}
        <div className="grid gap-6 xl:grid-cols-12 items-stretch">
          <div className="xl:col-span-8 flex flex-col">
            <StageFunnelCard
              title="Operations and talent funnel"
              subtitle="Click any metric to inspect live throughput across operations, supply health, and campus talent."
              stages={[
                {
                  label: "SLA compliance",
                  value: `${latestOps.slaCompliancePct}%`,
                  pct: latestOps.slaCompliancePct,
                  detail: `${latestOps.slaCompliancePct}% across active service lines`,
                },
                {
                  label: "Ops efficiency",
                  value: `${latestOps.efficiencyScore}%`,
                  pct: latestOps.efficiencyScore,
                  detail: `INR ${latestOps.revenueImpactLakhs}L measurable operational impact`,
                },
                {
                  label: "Workforce ready",
                  value: `${latestOps.workforceReadinessPct}%`,
                  pct: latestOps.workforceReadinessPct,
                  detail: `${latestOps.sprintVelocity} pts current sprint velocity`,
                },
                {
                  label: "Tracked SKUs",
                  value: `${inventoryAnalysis.forecasts.length}`,
                  pct: Math.max(36, stockHealthPct),
                  detail: `${inventoryAnalysis.criticalCount} critical · ${inventoryAnalysis.warningCount} low stock`,
                },
              ]}
              actionChips={[
                { label: "workflows", href: "/industry/workflows" },
                { label: "playbook", href: "/industry/playbook" },
                { label: "verified-talent", href: "/industry/talent" },
                { label: "bounties", href: "/industry/bounties" },
              ]}
              onOpenCommand={() => setCommandOpen(true)}
            />
          </div>

          <div className="xl:col-span-4 rounded-[24px] border border-[var(--border-subtle)] bg-white p-6 shadow-[var(--shadow-sm)] flex flex-col justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold tracking-[-0.02em]">
                  Operational health
                </h2>
                <Link
                  href="/industry/talent"
                  className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  Find talent
                </Link>
              </div>
              <p className="font-display text-5xl font-semibold tracking-[-0.04em] tabular-nums pt-2">
                {latestOps.efficiencyScore}%
              </p>
              <p className="text-sm text-[var(--ink-muted)]">
                INR {latestOps.revenueImpactLakhs}L impact · {latestOps.sprintVelocity} pts velocity
              </p>
            </div>

            <div className="space-y-4">
              <StripedProgress
                label="SLA compliance"
                valueLabel={`${latestOps.slaCompliancePct}%`}
                pct={latestOps.slaCompliancePct}
                tone="green"
              />
              <StripedProgress
                label="Workforce skill readiness"
                valueLabel={`${latestOps.workforceReadinessPct}%`}
                pct={latestOps.workforceReadinessPct}
                tone="blue"
              />
              <StripedProgress
                label="Healthy SKU stock ratio"
                valueLabel={`${healthySkus} / ${inventoryAnalysis.forecasts.length}`}
                pct={stockHealthPct}
                tone={inventoryAnalysis.criticalCount > 0 ? "pink" : "green"}
              />
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span>Automation pipelines ready</span>
              <Link
                href="/industry/workflows"
                className="font-semibold text-[var(--ink-primary)] hover:underline"
              >
                {ws?.workflows.length ?? 0} active DAGs →
              </Link>
            </div>
          </div>
        </div>

        {/* Row 2: Trend Chart + AI Decision Panel + Gradient Action Card */}
        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>Efficiency and readiness trend</span>
              </CardTitle>
              <CardDescription>
                Monthly operational efficiency vs verified workforce readiness.
              </CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ws?.opsMetrics ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e9ef" />
                  <XAxis dataKey="period" tick={{ fontSize: 12, fill: "#6e7381" }} />
                  <YAxis tick={{ fontSize: 12, fill: "#6e7381" }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="efficiencyScore"
                    name="Efficiency %"
                    stroke="#2563eb"
                    fill="#dbeafe"
                  />
                  <Area
                    type="monotone"
                    dataKey="workforceReadinessPct"
                    name="Readiness %"
                    stroke="#16a34a"
                    fill="#dcfce7"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-4 flex flex-col justify-between">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-[var(--ink-primary)]" />
                <span>Recommended ops actions</span>
              </CardTitle>
              <CardDescription>
                Reason-coded alerts connected to reorder POs and campus bounties.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {inventoryAnalysis.recommendations.slice(0, 3).map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{rec.title}</span>
                    <Badge variant="warning" className="font-mono text-[10px]">
                      {rec.reasonCode}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                    {rec.detail}
                  </p>
                </div>
              ))}
              <Button className="w-full" variant="outline" asChild>
                <Link href="/industry/workflows">
                  <Workflow className="h-4 w-4" />
                  Open Workflow Studio
                </Link>
              </Button>
            </CardContent>
          </Card>

          <div className="lg:col-span-3 flex flex-col">
            <GradientInsightCard
              label="Supply alert"
              headline={`${inventoryAnalysis.criticalCount} critical`}
              summary="Convert critical SKU or workflow bottlenecks directly into scoped student micro-bounties."
              ctaLabel="Manage bounties"
              ctaHref="/industry/bounties"
            />
          </div>
        </div>

        {/* Row 3: Smart Inventory & Supply Health Ledger */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PackageCheck className="h-4 w-4 text-[var(--accent-secondary)]" />
              <span>Inventory and supply health ledger</span>
            </CardTitle>
            <CardDescription>
              Trigger an automated reorder PO or launch a scoped campus micro-bounty on any SKU below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU / Asset</TableHead>
                  <TableHead>Stock / Reorder</TableHead>
                  <TableHead>Days to stockout</TableHead>
                  <TableHead>Supplier lead time</TableHead>
                  <TableHead>Est. PO cost</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventoryAnalysis.forecasts.map((f) => (
                  <TableRow key={f.asset.id}>
                    <TableCell>
                      <p className="font-semibold text-sm">{f.asset.name}</p>
                      <p className="font-mono text-xs text-[var(--ink-muted)]">
                        {f.asset.sku} · {f.asset.supplier}
                      </p>
                    </TableCell>
                    <TableCell className="text-sm">
                      {f.asset.currentStock} / {f.asset.reorderPoint} units
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          f.severity === "critical"
                            ? "danger"
                            : f.severity === "warning"
                              ? "warning"
                              : "verified"
                        }
                      >
                        {f.severity === "critical" && (
                          <AlertTriangle className="h-3 w-3" />
                        )}
                        {f.daysToStockout} days
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">
                      {f.asset.leadTimeDays}d{" "}
                      {f.anomalyDetected && (
                        <span className="text-[var(--status-danger)] font-semibold">
                          (+{f.leadTimeAnomalyDays}d delay)
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {formatCurrencyINR(f.estimatedOrderCostInr)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => triggerInventoryAction("reorder_po", f.asset.id)}
                        >
                          Reorder PO
                        </Button>
                        <Button
                          size="sm"
                          onClick={() =>
                            triggerInventoryAction("convert_to_bounty", f.asset.id)
                          }
                        >
                          Launch bounty
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
