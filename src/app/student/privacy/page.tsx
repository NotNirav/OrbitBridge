"use client";

import { useState } from "react";
import { Download, Lock, ShieldAlert, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

export default function StudentPrivacyPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;
  const profile = data?.session.profile;
  const [erasureReason, setErasureReason] = useState("");

  async function toggleConsent(purposeKey: string, granted: boolean) {
    const res = await fetch("/api/privacy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_consent", purposeKey, granted }),
    });
    if (res.ok) {
      await refresh();
      notify(`Consent updated for ${purposeKey.replace(/_/g, " ")}.`, "success");
    }
  }

  async function revokeGitHub() {
    const res = await fetch("/api/privacy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "revoke_github" }),
    });
    if (res.ok) {
      await refresh();
      notify("GitHub ingestion access revoked immediately under DPDP Act!", "info");
    }
  }

  async function downloadDataExport() {
    const res = await fetch("/api/privacy");
    const json = await res.json();
    const blob = new Blob([JSON.stringify(json.exportBundle, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${profile?.handle ?? "student"}-dpdp-export.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function requestErasure(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/privacy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "erasure_request", reason: erasureReason }),
    });
    if (res.ok) {
      setErasureReason("");
      await refresh();
      notify("DPDP Erasure Request recorded in cryptographic audit log.", "success");
    }
  }

  return (
    <AppShell
      suite="student"
      title="DPDP Act 2023 + Rules 2025 Privacy & Consent Vault"
      subtitle="Granular purpose consent, instant GitHub revocation, plain-language score explanations, and 1-click personal data export."
    >
      <div className="space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-[var(--accent-primary)]" />
                Granular Purpose Consent Controls
              </CardTitle>
              <CardDescription>
                Zero behavioral tracking for minors · Every toggle is persisted & appended to the SHA-256 audit log.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={downloadDataExport}>
                <Download className="h-4 w-4" />
                Export My Data (JSON)
              </Button>
              <Button size="sm" variant="danger" onClick={revokeGitHub}>
                <ShieldAlert className="h-4 w-4" />
                Revoke GitHub Access
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {(ws?.consentRecords ?? []).map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{c.purposeTitle}</span>
                    <Badge variant={c.granted ? "verified" : "secondary"}>
                      {c.granted ? "Consented" : "Revoked"}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)]">{c.noticeText}</p>
                </div>
                <Switch
                  checked={c.granted}
                  onCheckedChange={(val) => toggleConsent(c.purposeKey, val)}
                  aria-label={`Toggle consent for ${c.purposeTitle}`}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Plain-Language Algorithmic Explanation</CardTitle>
              <CardDescription>
                How OrbitBridge computes your readiness without black-box scores or AI detectors.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-[var(--ink-secondary)]">
              <p>
                • <strong>Skill Verification:</strong> Requires an active, non-expired proof artifact (GitHub commits, Code Defense Q&A, Industry Micro-Bounty, or Faculty Lab/CAD sign-off).
              </p>
              <p>
                • <strong>Zero AI-Code-Detector Penalties:</strong> OrbitBridge never runs unreliable AI-percentage detectors on your code.
              </p>
              <p>
                • <strong>Human Oversight:</strong> Any automated placement risk alert or eligibility recommendation stays pending until a T&P officer reviews it.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trash2 className="h-4 w-4 text-[var(--status-danger)]" />
                DPDP Data Erasure Request
              </CardTitle>
              <CardDescription>
                Submit a formal data erasure or correction request to your institution&apos;s Data Protection Officer.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={requestErasure} className="flex gap-2">
                <Input
                  value={erasureReason}
                  onChange={(e) => setErasureReason(e.target.value)}
                  placeholder="Specify records to erase or correct..."
                  required
                />
                <Button type="submit" variant="outline">
                  Log Request
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
