"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Download, Printer, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTimeShort } from "@/lib/utils";

export default function AdminGovernancePage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;
  const [auditReport, setAuditReport] = useState<any>(null);
  const [runningAudit, setRunningAudit] = useState(false);

  async function runIntegrityAudit(simulateTamper = false) {
    setRunningAudit(true);
    try {
      const res = await fetch("/api/governance/audit-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ simulateTamper }),
      });
      const json = await res.json();
      setAuditReport(json);
      if (!simulateTamper) {
        await refresh();
      }
      notify(
        json.ok
          ? "RLS Isolation & SHA-256 Hash-Chain verified cleanly!"
          : "Tamper simulation caught payload mutation!",
        json.ok ? "success" : "info"
      );
    } finally {
      setRunningAudit(false);
    }
  }

  return (
    <AppShell
      suite="admin"
      title="Governance, NAAC/NIRF Accreditation & Security Integrity"
      subtitle="1-Click NAAC/NIRF Excel & PDF exports + Live Multi-Tenant RLS & SHA-256 Hash-Chain Integrity Auditor."
    >
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* NAAC/NIRF Exporter */}
          <Card>
            <CardHeader>
              <CardTitle>NAAC / NIRF Accreditation Export Suite</CardTitle>
              <CardDescription>
                Exports multi-sheet Excel (.xlsx) with institutional overview, branch outcomes, and verified student skill ledger.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Button asChild>
                <a href="/api/governance/export-naac" download>
                  <Download className="h-4 w-4" />
                  Download NAAC/NIRF Excel (.xlsx)
                </a>
              </Button>
              <Button variant="outline" onClick={() => window.print()}>
                <Printer className="h-4 w-4" />
                Print Governance PDF
              </Button>
            </CardContent>
          </Card>

          {/* Live RLS & Hash-Chain Integrity Audit */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[var(--status-verified)]" />
                Live RLS & SHA-256 Hash-Chain Integrity Runner
              </CardTitle>
              <CardDescription>
                Proves zero cross-tenant leakage between Apex & Horizon and verifies every SHA-256 audit link.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Button
                variant="verified"
                disabled={runningAudit}
                onClick={() => runIntegrityAudit(false)}
              >
                <CheckCircle2 className="h-4 w-4" />
                Run RLS & Hash-Chain Integrity Audit
              </Button>
              <Button
                variant="outline"
                disabled={runningAudit}
                onClick={() => runIntegrityAudit(true)}
              >
                <AlertTriangle className="h-4 w-4" />
                Simulate Tamper Detection
              </Button>
            </CardContent>
          </Card>
        </div>

        {auditReport && (
          <Card
            className={
              auditReport.ok
                ? "border-[var(--status-verified-border)] bg-[var(--status-verified-bg)]"
                : "border-[var(--status-danger-border)] bg-[var(--status-danger-bg)]"
            }
          >
            <CardHeader>
              <CardTitle className="text-sm">
                {auditReport.ok
                  ? "Security audit passed: zero cross-tenant leakage and intact hash chain"
                  : "TAMPERING DETECTED BY SHA-256 VERIFIER"}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 md:grid-cols-2 text-xs">
              <div className="rounded bg-white/80 p-3 space-y-1 border">
                <p className="font-semibold">SHA-256 Audit Chain Check</p>
                <p>{auditReport.hashChain.reason}</p>
                <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                  Entries Checked: {auditReport.hashChain.totalEntries} · Broken Seq:{" "}
                  {auditReport.hashChain.brokenAtSeq ?? "None"}
                </p>
              </div>
              <div className="rounded bg-white/80 p-3 space-y-1 border">
                <p className="font-semibold">Multi-Tenant RLS Isolation Check</p>
                <p>{auditReport.rlsIsolation.detail}</p>
                <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                  Leaked Rows: {auditReport.rlsIsolation.crossTenantLeakCount}
                </p>
              </div>
              {auditReport.liveDatabase && (
                <div className="md:col-span-2 rounded bg-white/80 p-3 flex flex-wrap items-center justify-between gap-2 border">
                  <div>
                    <p className="font-semibold">
                      Live Database Status: {auditReport.liveDatabase.provider}
                    </p>
                    <p className="font-mono text-[11px] text-[var(--ink-muted)]">
                      Tenants in Supabase: {auditReport.liveDatabase.tenantCount} · Mirrored Audit Rows: {auditReport.liveDatabase.auditRowCount}
                    </p>
                  </div>
                  <Badge variant={auditReport.liveDatabase.connected ? "verified" : "warning"}>
                    {auditReport.liveDatabase.connected ? "Supabase Connected" : "Local Fallback"}
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Append-Only Audit Log */}
        <Card>
          <CardHeader>
            <CardTitle>Append-Only SHA-256 Audit Ledger ({ws?.auditLog.length ?? 0} Entries)</CardTitle>
            <CardDescription>
              Protected by PostgreSQL BEFORE UPDATE OR DELETE trigger; chained via prevHash + canonical JSON payload.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Seq</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Actor</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Entry Hash</TableHead>
                  <TableHead>Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...(ws?.auditLog ?? [])].reverse().slice(0, 20).map((entry) => (
                  <TableRow key={entry.id}>
                    <TableCell className="font-mono text-xs">#{entry.seq}</TableCell>
                    <TableCell>
                      <Badge variant="observed">{entry.action}</Badge>
                    </TableCell>
                    <TableCell className="text-xs">{entry.actorId}</TableCell>
                    <TableCell className="text-xs font-mono">{entry.entityId}</TableCell>
                    <TableCell className="text-[11px] font-mono text-[var(--ink-muted)]">
                      {entry.entryHash.slice(0, 16)}...
                    </TableCell>
                    <TableCell className="text-xs text-[var(--ink-muted)]">
                      {formatDateTimeShort(entry.createdAt)}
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
