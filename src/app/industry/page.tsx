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
  ArrowRight,
  Cpu,
  Lightbulb,
  PackageCheck,
  Workflow,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { analyzeInventoryPortfolio } from "@/lib/engines/inventory-forecast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrencyINR } from "@/lib/utils";

export default function IndustryOpsPage() {
  const { data, refresh, notify } = useAppWorkspace();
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
    const res = await fetch("/api/industry/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, assetId }),
    });
    const json = await res.json();
    if (res.ok) {
      await refresh();
      notify(json.message ?? "Action executed!", "success");
    } else {
      notify(json.error ?? "Action failed", "error");
    }
  }

  return (
    <AppShell
      suite="industry"
      title="Industry Operations, Inventory & Workforce Intelligence"
      subtitle={`Real-time business KPIs, stockout & supplier anomaly forecasting, and 1-click Micro-Bounty sprint launch for ${tenant?.name ?? "Industry Org"}.`}
    >
      <div className="space-y-6">
        {/* Executive KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Operational Efficiency</CardDescription>
              <CardTitle className="text-3xl tabular-nums">{latestOps.efficiencyScore}%</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[var(--status-verified)]">
              SLA Compliance: {latestOps.slaCompliancePct}%
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Sprint & Ops Velocity</CardDescription>
              <CardTitle className="text-3xl tabular-nums">{latestOps.sprintVelocity} pts</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[var(--ink-muted)]">
              INR {latestOps.revenueImpactLakhs}L operational impact
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Inventory Health Alerts</CardDescription>
              <CardTitle className="text-3xl tabular-nums text-[var(--status-danger)]">
                {inventoryAnalysis.criticalCount} Critical · {inventoryAnalysis.warningCount} Low
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[var(--ink-muted)]">
              {inventoryAnalysis.forecasts.length} tracked SKUs
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Workforce Skill Readiness</CardDescription>
              <CardTitle className="text-3xl tabular-nums">{latestOps.workforceReadinessPct}%</CardTitle>
            </CardHeader>
            <CardContent>
              <Link
                href="/industry/talent"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Discover Verified Talent <ArrowRight className="h-3 w-3" />
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Ops Trend Chart */}
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-[var(--accent-primary)]" />
                Efficiency, Velocity & Workforce Readiness Trend
              </CardTitle>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={ws?.opsMetrics ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e6e7ec" />
                  <XAxis dataKey="period" tick={{ fontSize: 12, fill: "#646975" }} />
                  <YAxis tick={{ fontSize: 12, fill: "#646975" }} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="efficiencyScore"
                    name="Efficiency %"
                    stroke="#141416"
                    fill="#e8eaee"
                  />
                  <Area
                    type="monotone"
                    dataKey="workforceReadinessPct"
                    name="Readiness %"
                    stroke="#0c7a6d"
                    fill="#d1fae5"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* AI Decision Intelligence Panel */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-[var(--ink-primary)]" />
                AI Decision Intelligence Panel
              </CardTitle>
              <CardDescription>
                Plain-language bottleneck recommendations wired directly to Reorder POs & Campus Micro-Bounties.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {inventoryAnalysis.recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{rec.title}</span>
                    <Badge variant="warning" className="font-mono text-[10px]">
                      {rec.reasonCode}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)]">{rec.detail}</p>
                </div>
              ))}
              <Button className="w-full" variant="outline" asChild>
                <Link href="/industry/workflows">
                  <Workflow className="h-4 w-4" />
                  Open Visual Workflow Automation Studio
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Smart Inventory & Supply Ledger */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PackageCheck className="h-4 w-4 text-[var(--accent-secondary)]" />
              Smart Inventory & Supply Health Ledger
            </CardTitle>
            <CardDescription>
              Convert any critical SKU bottleneck into a Campus Micro-Bounty or trigger an automated Reorder PO.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU / Asset</TableHead>
                  <TableHead>Stock / Reorder</TableHead>
                  <TableHead>Days to Stockout</TableHead>
                  <TableHead>Supplier Lead Time</TableHead>
                  <TableHead>Est. PO Cost</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventoryAnalysis.forecasts.map((f) => (
                  <TableRow key={f.asset.id}>
                    <TableCell>
                      <p className="font-semibold text-xs">{f.asset.name}</p>
                      <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                        {f.asset.sku} · {f.asset.supplier}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs">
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
                    <TableCell className="text-xs">
                      {f.asset.leadTimeDays}d{" "}
                      {f.anomalyDetected && (
                        <span className="text-[var(--status-danger)] font-semibold">
                          (+{f.leadTimeAnomalyDays}d delay)
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-xs">
                      {formatCurrencyINR(f.estimatedOrderCostInr)}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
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
                          Launch Bounty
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
