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
import { ArrowUpDown, Building2, CheckCircle2, Search, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { computeNaacNirfMetrics } from "@/lib/engines/accreditation-export";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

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
  const { data } = useAppWorkspace();
  const ws = data?.workspace;
  const tenant = data?.session.tenant;

  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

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
        header: "Verified Skills",
        cell: ({ row }) => (
          <Badge variant={row.original.verifiedCount > 0 ? "verified" : "warning"}>
            {row.original.verifiedCount} verified ({row.original.defendedCount} defended)
          </Badge>
        ),
      },
      { accessorKey: "targetRole", header: "Target Role" },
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

  return (
    <AppShell
      suite="admin"
      title="Campus & T&P Executive Command Center"
      subtitle="Unified placement readiness, branch skill-gap heatmaps, facility utilization, and isolated multi-tenant cohort management."
    >
      <div className="space-y-6">
        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Verified Skill Coverage</CardDescription>
              <CardTitle className="text-2xl">
                {metrics?.overallPlacementReadinessPct ?? 0}%
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[var(--ink-muted)]">
              {metrics?.totalStudents ?? 0} tenant students · {metrics?.verifiedSkillsCount ?? 0} verified proofs
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Code-Defended Proofs</CardDescription>
              <CardTitle className="text-2xl">
                {metrics?.codeDefendedSkillsCount ?? 0}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[var(--status-verified)] flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> Authorship-verified (0 AI detectors)
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Active Placement Drives</CardDescription>
              <CardTitle className="text-2xl">{ws?.drives.length ?? 0}</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[var(--ink-muted)]">
              {ws?.driveApplications.length ?? 0} applications · {ws?.appeals.filter((a) => a.status === "pending").length ?? 0} pending appeals
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Campus Ops & Helpdesk</CardDescription>
              <CardTitle className="text-2xl">
                {ws?.campusResources.length ?? 0} Venues · {openTickets} Open
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[var(--ink-muted)]">
              {ws?.agentProposals.filter((p) => p.status === "pending_human_review").length ?? 0} AI proposals awaiting human sign-off
            </CardContent>
          </Card>
        </div>

        {/* Quick Navigation */}
        <div className="flex flex-wrap gap-2.5">
          <Button asChild>
            <Link href="/admin/simulator">
              <SlidersHorizontal className="h-4 w-4" />
              Open Digital Twin What-If & 4/5ths Fairness Simulator
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/admin/agents">Review Pending AI Agent Proposals</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/admin/governance">
              <ShieldCheck className="h-4 w-4" />
              Run RLS & Hash-Chain Audit / Export NAAC
            </Link>
          </Button>
        </div>

        {/* Cohort Skill-Gap & Branch Outcomes Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[var(--accent-primary)]" />
              Cohort Skill-Gap & Verified Readiness by Branch
            </CardTitle>
            <CardDescription>
              Live branch-level verified skill coverage (%) and average CGPA inside {tenant?.name}.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics?.branchSummaries ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="branch" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar
                  dataKey="verifiedSkillCoveragePct"
                  name="Verified Coverage %"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="totalStudents"
                  name="Total Students"
                  fill="#0f766e"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* TanStack Cohort Grid */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
            <div>
              <CardTitle>Tenant-Isolated Student Cohort Ledger</CardTitle>
              <CardDescription>
                Click any student name to inspect their zero-login Public Skill Passport.
              </CardDescription>
            </div>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-[var(--ink-muted)]" />
              <Input
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
                placeholder="Filter by name, branch, role..."
                className="pl-8"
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
