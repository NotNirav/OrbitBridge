"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  ShieldCheck,
} from "lucide-react";
import { BRAND } from "@/config/brand";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function PublicSkillPassportPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = use(params);
  const [payload, setPayload] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [showVc, setShowVc] = useState(false);

  useEffect(() => {
    fetch(`/api/passport/${encodeURIComponent(handle)}`, { cache: "no-store" })
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) {
          setError(json.error ?? "Passport unavailable");
        } else {
          setPayload(json);
        }
      })
      .catch(() => setError("Failed to load public passport"));
  }, [handle]);

  if (error) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Public Skill Passport</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/">Return to {BRAND.name}</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center p-6 text-sm text-[var(--ink-muted)]">
        Verifying cryptographic Skill Passport...
      </div>
    );
  }

  const {
    profile,
    tenant,
    skills,
    evidences,
    defenseSessions,
    bountyWins,
    verifiableCredential,
    auditChainValid,
  } = payload;

  const passportUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://orbitbridge.app/passport/${handle}`;

  function downloadVc() {
    const blob = new Blob([JSON.stringify(verifiableCredential, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${handle}-w3c-vc.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-8 px-4">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="outline" size="sm" asChild>
            <Link href="/">
              <ArrowLeft className="h-3.5 w-3.5" />
              {BRAND.name} Home
            </Link>
          </Button>
          <Badge variant={auditChainValid ? "verified" : "danger"}>
            <ShieldCheck className="h-3.5 w-3.5" />
            {auditChainValid
              ? "Zero-Login · SHA-256 Chain Verified"
              : "Audit Integrity Warning"}
          </Badge>
        </div>

        {/* Hero Card */}
        <Card>
          <CardContent className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold">{profile.fullName}</h1>
                <Badge variant="observed">{tenant.name}</Badge>
              </div>
              <p className="text-sm text-[var(--ink-secondary)]">
                {profile.branch} · Batch {profile.batchYear} · CGPA{" "}
                {profile.cgpa?.toFixed(2)} · {profile.targetRole}
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <Button size="sm" variant="outline" onClick={() => setShowVc((v) => !v)}>
                  {showVc ? "Hide W3C VC JSON" : "Inspect W3C VC JSON"}
                </Button>
                <Button size="sm" onClick={downloadVc}>
                  <Download className="h-3.5 w-3.5" />
                  Export W3C VC
                </Button>
              </div>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-2.5 text-center shrink-0">
              <QRCodeSVG value={passportUrl} size={104} />
              <p className="text-[10px] font-mono text-[var(--ink-muted)] mt-1">
                /passport/{handle}
              </p>
            </div>
          </CardContent>
        </Card>

        {showVc && (
          <pre className="max-h-72 overflow-auto rounded-[var(--radius-lg)] bg-slate-950 p-4 text-[11px] font-mono text-emerald-300">
            {JSON.stringify(verifiableCredential, null, 2)}
          </pre>
        )}

        {/* Verified Skills */}
        <Card>
          <CardHeader>
            <CardTitle>Evidence-Verified Skill DNA</CardTitle>
            <CardDescription>
              Every Verified badge is backed by an active, non-expired proof record.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {skills.map((sk: any) => (
              <div
                key={sk.id}
                className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3.5"
              >
                <div>
                  <p className="text-sm font-semibold">{sk.skillName}</p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {sk.domain} · {sk.proficiency}% proficiency
                  </p>
                </div>
                <Badge
                  variant={
                    sk.status === "verified"
                      ? "verified"
                      : sk.status === "expired"
                        ? "danger"
                        : "observed"
                  }
                >
                  {sk.status}
                  {sk.defended ? " · Defended" : ""}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Evidence Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Cryptographic Evidence Trail ({evidences.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {evidences.map((ev: any) => (
              <div
                key={ev.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3.5"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[var(--status-verified)]" />
                    <span className="text-sm font-semibold">{ev.title}</span>
                    <Badge variant="secondary">{ev.sourceType}</Badge>
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)]">{ev.description}</p>
                  <p className="text-[11px] font-mono text-[var(--ink-muted)]">
                    Artifact Hash: {ev.artifactHash} · Verified by {ev.verifiedBy ?? "OrbitBridge"}
                  </p>
                </div>
                <a
                  href={ev.proofUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium text-[var(--accent-primary)] hover:underline flex items-center gap-1"
                >
                  Proof <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ))}
          </CardContent>
        </Card>

        {(defenseSessions.length > 0 || bountyWins.length > 0) && (
          <div className="grid gap-4 md:grid-cols-2">
            {defenseSessions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">AI Code Defense Verdicts</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {defenseSessions.map((d: any) => (
                    <div key={d.id} className="text-xs flex justify-between border-b pb-2">
                      <span>{d.skillName} ({d.repoName})</span>
                      <Badge variant="verified">{d.overallScore}% Passed</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
            {bountyWins.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Industry Micro-Bounty Awards</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {bountyWins.map((b: any) => (
                    <div key={b.id} className="text-xs flex justify-between border-b pb-2">
                      <span>{b.bountyTitle}</span>
                      <Badge variant="verified">{b.rubricScore}% · {b.status}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
