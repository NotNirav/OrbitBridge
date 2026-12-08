"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, FileWarning, Send } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  EligibilityCheckResult,
  EligibilityRuleVersion,
  PlacementDrive,
} from "@/lib/engines/types";

interface StudentDriveRow {
  drive: PlacementDrive;
  rule?: EligibilityRuleVersion;
  eligibility?: EligibilityCheckResult;
}

export default function StudentDrivesPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const [driveRows, setDriveRows] = useState<StudentDriveRow[]>([]);
  const [appealDriveId, setAppealDriveId] = useState<string | null>(null);
  const [appealReason, setAppealReason] = useState("");
  const [appealUrl, setAppealUrl] = useState("");

  async function loadDrives() {
    const res = await fetch("/api/drives", { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      setDriveRows(json.drives ?? []);
    }
  }

  useEffect(() => {
    loadDrives();
  }, [data?.session.personaId]);

  async function applyToDrive(driveId: string) {
    const res = await fetch("/api/drives/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ driveId }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error ?? "Eligibility check failed", "error");
      return;
    }
    await refresh();
    await loadDrives();
    notify("Applied cleanly with reproducible rule snapshot!", "success");
  }

  async function submitAppeal(e: React.FormEvent) {
    e.preventDefault();
    if (!appealDriveId) return;
    const res = await fetch("/api/drives/appeals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        driveId: appealDriveId,
        reason: appealReason,
        supportingEvidenceUrl: appealUrl || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error ?? "Appeal failed", "error");
      return;
    }
    setAppealDriveId(null);
    setAppealReason("");
    setAppealUrl("");
    await refresh();
    notify("Formal Eligibility Appeal logged with T&P Committee!", "success");
  }

  const profile = data?.session.profile;
  const myApps =
    data?.workspace.driveApplications.filter((a) => a.studentId === profile?.id) ??
    [];
  const myAppeals =
    data?.workspace.appeals.filter((a) => a.studentId === profile?.id) ?? [];

  return (
    <AppShell
      suite="student"
      title="Placement Drives, Versioned Eligibility & Appeals"
      subtitle="Every eligibility decision snapshots the exact rule version and predicates so you can inspect outcomes and appeal with evidence."
    >
      <div className="space-y-6">
        <div className="grid gap-4 lg:grid-cols-2">
          {driveRows.map(({ drive, rule, eligibility }) => {
            const applied = myApps.find((a) => a.driveId === drive.id);
            return (
              <Card key={drive.id}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="observed">{drive.companyName}</Badge>
                    <Badge variant="secondary">
                      Rule {rule?.version ?? "v1.0"} · {drive.packageLpa} LPA
                    </Badge>
                  </div>
                  <CardTitle>{drive.roleTitle}</CardTitle>
                  <CardDescription>
                    {drive.driveDate} · {drive.venueName}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {eligibility && (
                    <div className="space-y-1.5 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                      <div className="flex items-center justify-between text-xs font-semibold mb-1">
                        <span>Reproducible Predicate Breakdown</span>
                        <Badge variant={eligibility.eligible ? "verified" : "danger"}>
                          {eligibility.eligible ? "ELIGIBLE" : "BLOCKED"}
                        </Badge>
                      </div>
                      {eligibility.predicateResults.map((p) => (
                        <div
                          key={p.predicateId}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="flex items-center gap-1.5">
                            {p.passed ? (
                              <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-verified)]" />
                            ) : (
                              <AlertCircle className="h-3.5 w-3.5 text-[var(--status-danger)]" />
                            )}
                            {p.label}
                          </span>
                          <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                            {p.actualValue} ({p.reasonCode})
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    {applied ? (
                      <Badge variant="verified">
                        Applied ({applied.status}
                        {applied.fastTrackedFromBounty ? " · Bounty Fast-Track" : ""})
                      </Badge>
                    ) : eligibility?.eligible ? (
                      <Button size="sm" onClick={() => applyToDrive(drive.id)}>
                        <Send className="h-3.5 w-3.5" />
                        1-Click Apply
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setAppealDriveId(drive.id)}
                      >
                        <FileWarning className="h-3.5 w-3.5" />
                        Submit Eligibility Appeal
                      </Button>
                    )}
                  </div>

                  {appealDriveId === drive.id && (
                    <form onSubmit={submitAppeal} className="space-y-2.5 pt-2 border-t">
                      <Textarea
                        value={appealReason}
                        onChange={(e) => setAppealReason(e.target.value)}
                        placeholder="Explain mitigating factors or equivalent verified proof..."
                        required
                      />
                      <Input
                        value={appealUrl}
                        onChange={(e) => setAppealUrl(e.target.value)}
                        placeholder="Supporting Passport / Proof URL (optional)"
                      />
                      <div className="flex gap-2">
                        <Button type="submit" size="sm">
                          File Formal Appeal
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setAppealDriveId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {myAppeals.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Your Eligibility Appeals</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {myAppeals.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3 text-xs"
                >
                  <div>
                    <p className="font-semibold">{a.driveTitle}</p>
                    <p className="text-[var(--ink-muted)]">{a.reason}</p>
                  </div>
                  <Badge
                    variant={
                      a.status === "approved"
                        ? "verified"
                        : a.status === "rejected"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {a.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
