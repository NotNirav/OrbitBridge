"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, CheckCircle2, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { WhatIfSimulationResult } from "@/lib/engines/fairness-simulator";

export default function AdminSimulatorPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;

  const [minCgpa, setMinCgpa] = useState(7.5);
  const [maxBacklogs, setMaxBacklogs] = useState(0);
  const [requireVerifiedSkill, setRequireVerifiedSkill] = useState(true);
  const [requiredSkillId, setRequiredSkillId] = useState("sk-ts");
  const [bootcampLiftPct, setBootcampLiftPct] = useState(0);
  const [simResult, setSimResult] = useState<WhatIfSimulationResult | null>(null);
  const [driveId, setDriveId] = useState(ws?.drives[0]?.id ?? "drv-nexus-1");

  const runSimulation = useCallback(async () => {
    const res = await fetch("/api/simulator/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        minCgpa,
        maxBacklogs,
        requireVerifiedSkill,
        requiredSkillId,
        simulateTwoWeekBootcampLiftPct: bootcampLiftPct,
      }),
    });
    if (res.ok) {
      const json: { result: WhatIfSimulationResult } = await res.json();
      setSimResult(json.result);
    }
  }, [minCgpa, maxBacklogs, requireVerifiedSkill, requiredSkillId, bootcampLiftPct]);

  useEffect(() => {
    void runSimulation();
  }, [runSimulation, data?.session.tenant.id]);

  async function publishRuleVersion() {
    const res = await fetch("/api/drives/rules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        driveId,
        minCgpa,
        maxBacklogs,
        requiredSkillId: requiredSkillId === "any" ? "sk-ts" : requiredSkillId,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      await refresh();
      notify(`Published Eligibility Rule ${json.rule.version} cleanly!`, "success");
    } else {
      notify(json.error ?? "Publish failed", "error");
    }
  }

  const genderGroups =
    simResult?.dimensions.find((d) => d.dimension === "gender")?.groups ?? [];
  const categoryGroups =
    simResult?.dimensions.find((d) => d.dimension === "category")?.groups ?? [];

  return (
    <AppShell
      suite="admin"
      title="Digital Twin What-If Policy & Four-Fifths Fairness Simulator"
      subtitle="Model eligibility cutoffs and 2-week skill bootcamps before publishing to detect adverse impact (< 0.80 ratio) proactively."
    >
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Controls */}
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[var(--accent-primary)]" />
                Policy Sliders & Bootcamp Uplift
              </CardTitle>
              <CardDescription>
                Adjust cutoffs to test live impact on eligible cohort & Four-Fifths ratio.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span>Minimum CGPA Cutoff</span>
                  <span className="font-mono">{minCgpa.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="6.0"
                  max="9.0"
                  step="0.25"
                  value={minCgpa}
                  onChange={(e) => setMinCgpa(Number(e.target.value))}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span>Max Allowed Active Backlogs</span>
                  <span className="font-mono">{maxBacklogs}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="1"
                  value={maxBacklogs}
                  onChange={(e) => setMaxBacklogs(Number(e.target.value))}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span>Simulated 2-Week Skill Bootcamp Uplift</span>
                  <span className="font-mono">{bootcampLiftPct}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="10"
                  value={bootcampLiftPct}
                  onChange={(e) => setBootcampLiftPct(Number(e.target.value))}
                  className="w-full accent-[var(--status-verified)]"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-medium">Require Verified Skill Proof</span>
                <Switch
                  checked={requireVerifiedSkill}
                  onCheckedChange={setRequireVerifiedSkill}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium">Target Required Skill</label>
                <Select
                  value={requiredSkillId}
                  onChange={(e) => setRequiredSkillId(e.target.value)}
                >
                  <option value="any">Any Verified Skill</option>
                  {(ws?.skillTaxonomy ?? []).map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="pt-2 border-t space-y-2">
                <label className="text-xs font-semibold text-[var(--ink-secondary)]">
                  Publish As New Versioned Rule For Drive:
                </label>
                <div className="flex gap-2">
                  <Select value={driveId} onChange={(e) => setDriveId(e.target.value)}>
                    {(ws?.drives ?? []).map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.companyName} · {d.roleTitle}
                      </option>
                    ))}
                  </Select>
                  <Button onClick={publishRuleVersion}>
                    <ShieldCheck className="h-4 w-4" />
                    Publish Rule
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Simulation Output */}
          <div className="lg:col-span-7 space-y-4">
            {simResult && (
              <>
                <Card
                  className={
                    simResult.overallFourFifthsPass
                      ? "border-[var(--status-verified-border)] bg-[var(--status-verified-bg)]"
                      : "border-[var(--status-warning-border)] bg-[var(--status-warning-bg)]"
                  }
                >
                  <CardContent className="p-4 flex items-start gap-3">
                    {simResult.overallFourFifthsPass ? (
                      <CheckCircle2 className="h-5 w-5 text-[var(--status-verified)] shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-[var(--status-warning)] shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold">
                          {simResult.overallFourFifthsPass
                            ? "Four-Fifths (0.80) Fairness Benchmark Passed"
                            : "Adverse Impact Alert (< 0.80 Impact Ratio)"}
                        </span>
                        <Badge variant={simResult.overallFourFifthsPass ? "verified" : "warning"}>
                          Simulated Rate: {simResult.simulatedPlacementRatePct}%
                        </Badge>
                      </div>
                      <p className="text-xs text-[var(--ink-secondary)]">
                        {simResult.summaryAdvice}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid gap-4 sm:grid-cols-3">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>Baseline Eligible</CardDescription>
                      <CardTitle className="text-2xl">
                        {simResult.baselineEligibleCount} / {simResult.totalStudents}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-xs text-[var(--ink-muted)]">
                      {simResult.baselinePlacementRatePct}% baseline rate
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>Simulated Eligible</CardDescription>
                      <CardTitle className="text-2xl text-[var(--accent-primary)]">
                        {simResult.simulatedEligibleCount} / {simResult.totalStudents}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-xs text-[var(--ink-muted)]">
                      {simResult.simulatedPlacementRatePct}% projected rate
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardDescription>At-Risk Students</CardDescription>
                      <CardTitle className="text-2xl text-[var(--status-warning)]">
                        {simResult.atRiskStudentIds.length}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-xs text-[var(--ink-muted)]">
                      Targeted for skill bootcamp
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Four-Fifths Impact Ratio Across Gender & Category</CardTitle>
                    <CardDescription>
                      Dashed red line = 0.80 (80%) adverse-impact legal threshold.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[...genderGroups, ...categoryGroups]}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis dataKey="group" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 1.1]} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <ReferenceLine y={0.8} stroke="#dc2626" strokeDasharray="4 4" />
                        <Bar
                          dataKey="impactRatioVsHighest"
                          name="Impact Ratio"
                          fill="#4f46e5"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
