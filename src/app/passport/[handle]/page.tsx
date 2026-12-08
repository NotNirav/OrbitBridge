"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { BRAND } from "@/config/brand";
import {
  verifyCredentialPayload,
  type CredentialVerificationResult,
} from "@/lib/engines/skill-graph";
import type {
  BountySubmission,
  CodeDefenseSession,
  Profile,
  SkillEvidence,
  StudentSkill,
  Tenant,
} from "@/lib/engines/types";

interface PublicPassportPayload {
  profile: Profile;
  tenant: Tenant;
  skills: StudentSkill[];
  evidences: SkillEvidence[];
  defenseSessions: CodeDefenseSession[];
  bountyWins: BountySubmission[];
  verifiableCredential: Record<string, unknown> & {
    proof?: { jwsDigest?: string };
  };
  auditChainValid: boolean;
}
import { BrandMark } from "@/components/layout/brand-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

export default function PublicSkillPassportPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = use(params);
  const [payload, setPayload] = useState<PublicPassportPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showVc, setShowVc] = useState(false);
  const [verifierInput, setVerifierInput] = useState("");
  const [verificationResult, setVerificationResult] =
    useState<CredentialVerificationResult | null>(null);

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
    <div className="min-h-screen bg-[var(--bg-canvas)] py-8 px-4 sm:px-6">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[var(--accent-primary)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-md"
      >
        Skip to main content
      </a>
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 pb-2">
          <div className="flex items-center gap-4">
            <Link href="/" aria-label="OrbitBridge Home">
              <BrandMark size="md" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-sm text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Overview</span>
            </Link>
          </div>
          <Badge variant={auditChainValid ? "verified" : "danger"}>
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {auditChainValid
              ? "Zero-login SHA-256 chain verified"
              : "Audit integrity warning"}
          </Badge>
        </header>

        <main id="main-content" tabIndex={-1} className="space-y-6 outline-none">

        {/* Identity Sheet */}
        <Card>
          <CardContent className="p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-baseline gap-3">
                <h1 className="font-display text-3xl font-semibold tracking-[-0.03em]">
                  {profile.fullName}
                </h1>
                <span className="text-sm font-medium text-[var(--ink-muted)]">
                  {tenant.name}
                </span>
              </div>
              <p className="text-sm text-[var(--ink-secondary)] tabular-nums">
                {profile.branch} · Batch {profile.batchYear} · CGPA{" "}
                {profile.cgpa?.toFixed(2)} · {profile.targetRole}
              </p>
              <div className="flex flex-wrap gap-2.5 pt-3">
                <Button size="sm" onClick={downloadVc}>
                  <Download className="h-3.5 w-3.5" />
                  Export W3C VC
                </Button>
                <Button size="sm" variant="outline" onClick={() => setShowVc((v) => !v)}>
                  {showVc ? "Hide W3C VC JSON" : "Inspect W3C VC JSON"}
                </Button>
              </div>
            </div>
            <div
              role="img"
              aria-label={`Scannable QR code for ${profile.fullName}'s verified skill passport`}
              className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-white p-3 text-center shrink-0"
            >
              <QRCodeSVG value={passportUrl} size={104} />
              <p className="text-xs font-mono text-[var(--ink-muted)] mt-1.5">
                /passport/{handle}
              </p>
            </div>
          </CardContent>
        </Card>

        {showVc && (
          <pre className="max-h-72 overflow-auto rounded-[var(--radius-lg)] bg-[#111318] p-5 text-xs font-mono text-emerald-300">
            {JSON.stringify(verifiableCredential, null, 2)}
          </pre>
        )}

        {/* Verified Skills */}
        <Card>
          <CardHeader>
            <CardTitle>Evidence-verified Skill DNA</CardTitle>
            <CardDescription>
              Every verified status is backed by an active, non-expired proof record.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {skills.map((sk) => (
              <div
                key={sk.id}
                className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 px-4 py-3.5"
              >
                <div>
                  <p className="text-sm font-semibold">{sk.skillName}</p>
                  <p className="text-xs text-[var(--ink-muted)] tabular-nums">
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
            <CardTitle>Cryptographic evidence trail ({evidences.length})</CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-[var(--border-subtle)]">
            {evidences.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[var(--status-verified)]" />
                    <span className="text-sm font-semibold">{ev.title}</span>
                    <span className="text-xs text-[var(--ink-muted)]">{ev.sourceType}</span>
                  </div>
                  <p className="text-sm text-[var(--ink-secondary)]">{ev.description}</p>
                  <p className="text-xs font-mono text-[var(--ink-muted)]">
                    Hash: {ev.artifactHash} · Verified by {ev.verifiedBy ?? BRAND.name}
                  </p>
                </div>
                <a
                  href={ev.proofUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-medium text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                >
                  Inspect proof <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Instant Credential & Hash Verifier */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[var(--ink-primary)]" />
              Instant credential and artifact hash verifier
            </CardTitle>
            <CardDescription>
              Paste any W3C Verifiable Credential JSON or Evidence Artifact Hash to verify integrity and non-expiry without signing in.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const jsonStr = JSON.stringify(verifiableCredential, null, 2);
                  setVerifierInput(jsonStr);
                  setVerificationResult(verifyCredentialPayload(jsonStr, evidences));
                }}
              >
                Load this passport&apos;s W3C VC
              </Button>
              {evidences[0] && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const hash = evidences[0].artifactHash;
                    setVerifierInput(hash);
                    setVerificationResult(verifyCredentialPayload(hash, evidences));
                  }}
                >
                  Load sample artifact hash
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  const tampered = JSON.parse(JSON.stringify(verifiableCredential));
                  tampered.proof.jwsDigest = `${tampered.proof.jwsDigest}X`;
                  const str = JSON.stringify(tampered, null, 2);
                  setVerifierInput(str);
                  setVerificationResult(verifyCredentialPayload(str, evidences));
                }}
              >
                <ShieldAlert className="h-3.5 w-3.5 text-[var(--status-danger)]" />
                Simulate 1-char tamper
              </Button>
            </div>

            <Textarea
              aria-label="W3C Verifiable Credential JSON or Evidence Artifact Hash"
              value={verifierInput}
              onChange={(e) => setVerifierInput(e.target.value)}
              placeholder="Paste W3C Verifiable Credential JSON or an Evidence Artifact Hash (e.g. sha256-stu-aarav-0-9a7f)..."
              className="min-h-[110px] font-mono text-xs"
            />
            <Button
              size="sm"
              onClick={() =>
                setVerificationResult(
                  verifyCredentialPayload(verifierInput, evidences)
                )
              }
            >
              Verify credential or hash
            </Button>

            {verificationResult && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-[var(--radius-md)] border p-4 space-y-3 text-sm ${
                  verificationResult.valid
                    ? "border-[var(--status-verified-border)] bg-[var(--status-verified-bg)]"
                    : "border-[var(--status-danger-border)] bg-[var(--status-danger-bg)]"
                }`}
              >
                <div className="flex items-center justify-between font-semibold">
                  <span
                    className={`flex items-center gap-1.5 ${
                      verificationResult.valid
                        ? "text-[var(--status-verified)]"
                        : "text-[var(--status-danger)]"
                    }`}
                  >
                    {verificationResult.valid ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    {verificationResult.valid
                      ? "Cryptographic verification passed"
                      : "Verification failed"}
                  </span>
                  <Badge variant={verificationResult.valid ? "verified" : "danger"}>
                    {verificationResult.mode}
                  </Badge>
                </div>
                <p className="text-[var(--ink-primary)]">
                  {verificationResult.summary}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {verificationResult.checks.map((chk) => (
                    <div
                      key={chk.label}
                      className="rounded-[var(--radius-sm)] bg-white/90 border border-[var(--border-subtle)] px-3 py-2 flex items-start gap-2 text-xs"
                    >
                      {chk.passed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-verified)] shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-[var(--status-danger)] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-semibold text-[var(--ink-primary)]">{chk.label}</p>
                        <p className="text-[var(--ink-muted)]">{chk.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {(defenseSessions.length > 0 || bountyWins.length > 0) && (
          <div className="grid gap-6 md:grid-cols-2">
            {defenseSessions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>AI Code Defense verdicts</CardTitle>
                </CardHeader>
                <CardContent className="divide-y divide-[var(--border-subtle)]">
                  {defenseSessions.map((d) => (
                    <div key={d.id} className="text-sm flex justify-between items-center py-2.5 first:pt-0 last:pb-0">
                      <span>
                        {d.skillName} ({d.repoName})
                      </span>
                      <Badge variant="verified">{d.overallScore}% passed</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
            {bountyWins.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Industry micro-bounty awards</CardTitle>
                </CardHeader>
                <CardContent className="divide-y divide-[var(--border-subtle)]">
                  {bountyWins.map((b) => (
                    <div key={b.id} className="text-sm flex justify-between items-center py-2.5 first:pt-0 last:pb-0">
                      <span>{b.bountyTitle}</span>
                      <Badge variant="verified">
                        {b.rubricScore}% · {b.status}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        )}
        </main>
      </div>
    </div>
  );
}
