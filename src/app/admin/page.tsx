"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpDown, Briefcase, Search, Target } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { computeNaacNirfMetrics } from "@/lib/engines/accreditation-export";
import {
  DotMatrixCard,
  GradientInsightCard,
  StageFunnelCard,
  StripedProgress,
} from "@/components/dashboard/bento-widgets";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

interface StudentCohortRow {
  id: string;
  fullName: string;
  handle: string;
  branch: string;
  cgpa: number;
  backlogs: number;
  verifiedCount: number;
  defendedCount: number;
  targetRole: string;
}

export default function AdminDashboardPage() {
  const { data, refresh, notify, setCommandOpen } = useAppWorkspace();
  const ws = data?.workspace;
  const tenant = data?.session.tenant;

  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [targetEdits, setTargetEdits] = useState<Record<string, number>>({});
  const [crmCompany, setCrmCompany] = useState("");
  const [crmContact, setCrmContact] = useState("");
  const [crmStatus, setCrmStatus] = useState<"Confirmed" | "In Talks" | "Follow-up Due">("In Talks");
  const [crmNextAction, setCrmNextAction] = useState("");
  const [crmNote, setCrmNote] = useState("");

  async function saveBranchTarget(targetId: string, targetVerifiedPct: number) {
    const targetPlacementPct = targetEdits[targetId] ?? 85;
    const res = await fetch("/api/admin/playbook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_campus_target",
        targetId,
        targetPlacementPct,
        targetVerifiedPct,
      }),
    });
    if (res.ok) {
      await refresh();
      notify("Department placement target updated.", "success");
    }
  }

  async function addCrmEntry(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/playbook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_crm_note",
        companyName: crmCompany,
        contactName: crmContact,
        status: crmStatus,
        nextAction: crmNextAction,
        note: crmNote,
      }),
    });
    if (res.ok) {
      setCrmCompany("");
      setCrmContact("");
      setCrmNextAction("");
      setCrmNote("");
      await refresh();
      notify("Recruiter CRM entry logged.", "success");
    }
  }

  async function updateCrmStatus(
    noteId: string,
    status: "Confirmed" | "In Talks" | "Follow-up Due"
  ) {
    const res = await fetch("/api/admin/playbook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_crm_status", noteId, status }),
    });
    if (res.ok) {
      await refresh();
      notify(`Recruiter status updated to ${status}.`, "success");
    }
  }

  const metrics = useMemo(() => {
    if (!ws || !tenant) return null;
    return computeNaacNirfMetrics({
      tenant,
      students: ws.students,
      studentSkills: ws.studentSkills,
      drives: ws.drives,
      applications: ws.driveApplications,
    });
  }, [ws, tenant]);

  const rows: StudentCohortRow[] = useMemo(() => {
    if (!ws) return [];
    return ws.students.map((s) => {
      const sks = ws.studentSkills.filter((k) => k.studentId === s.id);
      const verified = sks.filter((k) => k.status === "verified");
      return {
        id: s.id,
        fullName: s.fullName,
        handle: s.handle,
        branch: s.branch ?? "General",
        cgpa: s.cgpa ?? 0,
        backlogs: s.backlogs ?? 0,
        verifiedCount: verified.length,
        defendedCount: verified.filter((k) => k.defended).length,
        targetRole: s.targetRole ?? "Engineer",
      };
    });
  }, [ws]);

  const columns = useMemo<ColumnDef<StudentCohortRow>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: ({ column }) => (
          <button
            type="button"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="flex items-center gap-1 cursor-pointer"
          >
            Student <ArrowUpDown className="h-3 w-3" />
          </button>
        ),
        cell: ({ row }) => (
          <Link
            href={`/passport/${row.original.handle}`}
            className="font-semibold text-[var(--accent-primary)] hover:underline"
          >
            {row.original.fullName}
          </Link>
        ),
      },
      { accessorKey: "branch", header: "Branch" },
      {
        accessorKey: "cgpa",
        header: "CGPA",
        cell: ({ row }) => row.original.cgpa.toFixed(2),
      },
      { accessorKey: "backlogs", header: "Backlogs" },
      {
        accessorKey: "verifiedCount",
        header: "Verified skills",
        cell: ({ row }) => (
          <Badge variant={row.original.verifiedCount > 0 ? "verified" : "warning"}>
            {row.original.verifiedCount} verified ({row.original.defendedCount} defended)
          </Badge>
        ),
      },
      { accessorKey: "targetRole", header: "Target role" },
    ],
    []
  );

  const table = useReactTable({
    data: rows,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const openTickets =
    ws?.helpdeskTickets.filter((t) => t.status !== "resolved").length ?? 0;
  const pendingProposals =
    ws?.agentProposals.filter((p) => p.status === "pending_human_review").length ?? 0;
  const pendingAppeals =
    ws?.appeals.filter((a) => a.status === "pending").length ?? 0;

  return (
    <AppShell
      suite="admin"
      title="Campus placement overview"
      subtitle="Track branch-wise verified skill readiness, placement goals, recruiter pipelines, and tenant-isolated student cohorts."
    >
      <div className="space-y-6">
        {/* Row 1: Zentra Bento Hero (8-col Placement Funnel + 4-col Readiness Summary) */}
        <div className="grid gap-6 xl:grid-cols-12 items-stretch">
          <div className="xl:col-span-8 flex flex-col">
            <StageFunnelCard
              title="Campus placement pipeline"
              subtitle={`Live cohort readiness and verification metrics inside ${tenant?.name ?? "your campus"}.`}
              stages={[
                {
                  label: "Enrolled cohort",
                  value: `${metrics?.totalStudents ?? 0}`,
                  pct: 100,
                  detail: `${metrics?.totalStudents ?? 0} students isolated to this campus`,
                },
                {
                  label: "Verified proofs",
                  value: `${metrics?.verifiedSkillsCount ?? 0}`,
                  pct: 84,
                  detail: `${metrics?.verifiedSkillsCount ?? 0} active evidence-backed skills`,
                },
                {
                  label: "Code defended",
                  value: `${metrics?.codeDefendedSkillsCount ?? 0}`,
                  pct: 64,
                  detail: `${metrics?.codeDefendedSkillsCount ?? 0} authorship vivas passed (0 AI detectors)`,
                },
                {
                  label: "Applications",
                  value: `${ws?.driveApplications.length ?? 0}`,
                  pct: 48,
                  detail: `${ws?.drives.length ?? 0} active drives · ${pendingAppeals} pending appeals`,
                },
              ]}
              actionChips={[
                { label: "fairness-simulator", href: "/admin/simulator" },
                { label: "ai-agents", href: "/admin/agents" },
                { label: "campus-ops", href: "/admin/campus-ops" },
                { label: "naac-export", href: "/admin/governance" },
              ]}
              onOpenCommand={() => setCommandOpen(true)}
            />
          </div>

          <div className="xl:col-span-4 rounded-[24px] border border-[var(--border-subtle)] bg-white p-6 shadow-[var(--shadow-sm)] flex flex-col justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold tracking-[-0.02em]">
                  Cohort readiness
                </h2>
                <Link
                  href="/admin/governance"
                  className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  Run RLS audit
                </Link>
              </div>
              <p className="font-display text-5xl font-semibold tracking-[-0.04em] tabular-nums pt-2">
                {metrics?.overallPlacementReadinessPct ?? 0}%
              </p>
              <p className="text-sm text-[var(--ink-muted)]">
                Students meeting verified skill coverage benchmarks
              </p>
            </div>

            <div className="space-y-4">
              <StripedProgress
                label="Verified skill coverage"
                valueLabel={`${metrics?.overallPlacementReadinessPct ?? 0}%`}
                pct={metrics?.overallPlacementReadinessPct ?? 0}
                tone="green"
              />
              <StripedProgress
                label="Active placement drives"
                valueLabel={`${ws?.drives.length ?? 0} open`}
                pct={Math.min(100, (ws?.drives.length ?? 1) * 28)}
                tone="blue"
              />
              <StripedProgress
                label="Agent proposals awaiting review"
                valueLabel={`${pendingProposals} pending`}
                pct={Math.min(100, Math.max(18, pendingProposals * 30))}
                tone="pink"
              />
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span>Pending student eligibility appeals</span>
              <Link
                href="/admin/campus-ops"
                className="font-semibold text-[var(--ink-primary)] hover:underline"
              >
                {pendingAppeals} open →
              </Link>
            </div>
          </div>
        </div>

        {/* Row 2: Branch Readiness Chart + Campus Ops Dot Matrix + Fairness Gradient Card */}
        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Verified readiness by branch</CardTitle>
              <CardDescription>
                Branch-level verified skill coverage (%) vs cohort size.
              </CardDescription>
            </CardHeader>
            <CardContent className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics?.branchSummaries ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e9ef" />
                  <XAxis dataKey="branch" tick={{ fontSize: 12, fill: "#6e7381" }} />
                  <YAxis tick={{ fontSize: 12, fill: "#6e7381" }} />
                  <Tooltip />
                  <Bar
                    dataKey="verifiedSkillCoveragePct"
                    name="Verified Coverage %"
                    fill="#2563eb"
                    radius={[8, 8, 0, 0]}
                  />
                  <Bar
                    dataKey="totalStudents"
                    name="Total Students"
                    fill="#14151a"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="lg:col-span-4 flex flex-col gap-6">
            <DotMatrixCard
              title="Campus venues & helpdesk"
              primaryMetric={`${ws?.campusResources.length ?? 0} venues`}
              peakLabel={`${openTickets} open tickets`}
              deltaLabel="AI queue"
              deltaValue={`${pendingProposals} pending`}
              columns={[2, 4, 3, 5, 3, 2, 4]}
            />
            <div className="rounded-[24px] border border-[var(--border-subtle)] bg-white p-5 shadow-[var(--shadow-sm)] flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-sm font-semibold">
                  Human-in-the-loop agent review
                </p>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                  {pendingProposals} AI recommendations awaiting officer sign-off.
                </p>
              </div>
              <Button size="sm" variant="outline" asChild>
                <Link href="/admin/agents">Review</Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-col">
            <GradientInsightCard
              label="Fairness check"
              headline="0.80+"
              summary="Simulate CGPA cutoffs and 2-week bootcamps against the Four-Fifths benchmark before publishing drives."
              ctaLabel="Open simulator"
              ctaHref="/admin/simulator"
            />
          </div>
        </div>

        {/* Row 3: Department Placement Targets & Private Recruiter CRM */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>Department placement targets (2026-27)</span>
              </CardTitle>
              <CardDescription>
                Adjust branch placement goals for {tenant?.name}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {(ws?.campusTargets ?? []).map((ct) => {
                const draftTarget = targetEdits[ct.id] ?? ct.targetPlacementPct;
                const pct = Math.min(
                  100,
                  Math.round(
                    (ct.currentPlacedPct / Math.max(1, ct.targetPlacementPct)) * 100
                  )
                );
                return (
                  <div
                    key={ct.id}
                    className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="font-semibold">
                        {ct.branch} · {ct.currentPlacedPct}% placed vs {ct.targetPlacementPct}% goal
                      </span>
                      <Badge variant="observed">Verified goal: {ct.targetVerifiedPct}%</Badge>
                    </div>
                    <Progress value={pct} />
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min={10}
                        max={100}
                        value={draftTarget}
                        onChange={(e) =>
                          setTargetEdits((prev) => ({
                            ...prev,
                            [ct.id]: Number(e.target.value),
                          }))
                        }
                        className="h-8 w-24 text-xs"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => saveBranchTarget(ct.id, ct.targetVerifiedPct)}
                      >
                        Save target %
                      </Button>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-[var(--accent-indigo)]" />
                <span>Recruiter CRM and follow-up notes</span>
              </CardTitle>
              <CardDescription>
                Track partner commitments, HR contacts, and next actions privately.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {(ws?.recruiterCrmNotes ?? []).map((crm) => (
                  <div
                    key={crm.id}
                    className="rounded-[16px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 p-3.5 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm">
                        {crm.companyName} · {crm.contactName}
                      </span>
                      <Select
                        aria-label={`Update status for ${crm.companyName}`}
                        value={crm.status}
                        onChange={(e) =>
                          updateCrmStatus(
                            crm.id,
                            e.target.value as "Confirmed" | "In Talks" | "Follow-up Due"
                          )
                        }
                        className="h-7 w-32 text-xs"
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="In Talks">In Talks</option>
                        <option value="Follow-up Due">Follow-up Due</option>
                      </Select>
                    </div>
                    <p className="text-[var(--ink-secondary)]">{crm.note}</p>
                    <p className="text-xs font-medium text-[var(--accent-primary)]">
                      Next action: {crm.nextAction}
                    </p>
                  </div>
                ))}
              </div>

              <form onSubmit={addCrmEntry} className="space-y-2.5 pt-3 border-t border-[var(--border-subtle)]">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Input
                    value={crmCompany}
                    onChange={(e) => setCrmCompany(e.target.value)}
                    placeholder="Company name"
                    required
                  />
                  <Input
                    value={crmContact}
                    onChange={(e) => setCrmContact(e.target.value)}
                    placeholder="HR or hiring contact"
                    required
                  />
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Select
                    aria-label="CRM partner status"
                    value={crmStatus}
                    onChange={(e) =>
                      setCrmStatus(
                        e.target.value as "Confirmed" | "In Talks" | "Follow-up Due"
                      )
                    }
                  >
                    <option value="In Talks">In Talks</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Follow-up Due">Follow-up Due</option>
                  </Select>
                  <Input
                    value={crmNextAction}
                    onChange={(e) => setCrmNextAction(e.target.value)}
                    placeholder="Next action"
                    required
                  />
                </div>
                <Textarea
                  value={crmNote}
                  onChange={(e) => setCrmNote(e.target.value)}
                  placeholder="Private T&P follow-up note..."
                  className="min-h-[64px]"
                  required
                />
                <Button type="submit" size="sm" className="w-full">
                  Log recruiter CRM note
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Row 4: Tenant-Isolated Student Cohort Directory */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
            <div>
              <CardTitle>Student cohort directory</CardTitle>
              <CardDescription>
                Click any student name to inspect their zero-login Public Skill Passport.
              </CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--ink-muted)]" />
              <Input
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                placeholder="Filter by name, branch, role..."
                className="pl-9 rounded-full"
              />
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((hg) => (
                  <TableRow key={hg.id}>
                    {hg.headers.map((header) => (
                      <TableHead key={header.id}>
                        {flexRender(
                          header.column.columnDef.header,
                          header.getContext()
                        )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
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
