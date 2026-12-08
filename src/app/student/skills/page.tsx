"use client";

import { useMemo, useState } from "react";
import {
  Background,
  Controls,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileCode2,
  GitBranch,
  PlusCircle,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { buildSkillGraphLayout } from "@/lib/engines/skill-graph";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { EvidenceSourceType } from "@/lib/engines/types";
import type { GitHubIngestReport } from "@/lib/integrations/github";

export default function StudentSkillsPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const profile = data?.session.profile;
  const ws = data?.workspace;

  const mySkills = useMemo(
    () => ws?.studentSkills.filter((s) => s.studentId === profile?.id) ?? [],
    [ws?.studentSkills, profile?.id]
  );
  const myEvidences = useMemo(
    () => ws?.skillEvidence.filter((e) => e.studentId === profile?.id) ?? [],
    [ws?.skillEvidence, profile?.id]
  );

  // GitHub Ingestion State
  const [ghUser, setGhUser] = useState(profile?.githubUsername ?? "vercel");
  const [ghLoading, setGhLoading] = useState(false);
  const [ghReport, setGhReport] = useState<GitHubIngestReport | null>(null);

  // Non-CS / Evidence Vault State
  const [skillId, setSkillId] = useState(ws?.skillTaxonomy[0]?.id ?? "sk-cad");
  const [sourceType, setSourceType] = useState<EvidenceSourceType>("cad_portfolio");
  const [evTitle, setEvTitle] = useState("");
  const [evDesc, setEvDesc] = useState("");
  const [evUrl, setEvUrl] = useState("https://orbitbridge.app/artifacts/portfolio-v1");
  const [submittingEv, setSubmittingEv] = useState(false);

  // W3C VC JSON State
  const [vcJson, setVcJson] = useState<string | null>(null);

  const flowGraph = useMemo(() => {
    const layout = buildSkillGraphLayout(mySkills, ws?.skillTaxonomy ?? []);
    const nodes: Node[] = layout.nodes.map((n) => ({
      id: n.id,
      position: n.position,
      data: {
        label: `${n.data.label}\n[${n.data.status.toUpperCase()} · ${n.data.proficiency}%]`,
      },
      style: {
        borderRadius: 10,
        padding: 10,
        fontSize: 11,
        fontWeight: 600,
        width: 220,
        border:
          n.data.status === "verified"
            ? "2px solid #059669"
            : n.data.status === "expired"
              ? "2px solid #dc2626"
              : "1.5px solid #2563eb",
        background:
          n.data.status === "verified"
            ? "#ecfdf5"
            : n.data.status === "expired"
              ? "#fef2f2"
              : "#eff6ff",
        color: "#0f172a",
      },
    }));
    const edges: Edge[] = layout.edges.map((e) => ({
      ...e,
      style: { stroke: e.animated ? "#059669" : "#64748b", strokeWidth: 2 },
    }));
    return { nodes, edges };
  }, [mySkills, ws?.skillTaxonomy]);

  async function handleGitHubIngest(e: React.FormEvent) {
    e.preventDefault();
    setGhLoading(true);
    try {
      const res = await fetch("/api/github/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: ghUser }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error ?? "GitHub sync failed", "error");
        return;
      }
      setGhReport(json.report);
      await refresh();
      notify(
        `Ingested @${json.report.username} (${json.report.topRepos.length} repos, commit coherence ${json.report.commitCoherenceScore}/100)`,
        "success"
      );
    } finally {
      setGhLoading(false);
    }
  }

  async function handleEvidenceSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingEv(true);
    try {
      const res = await fetch("/api/skills/evidence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillId,
          sourceType,
          title: evTitle,
          description: evDesc,
          proofUrl: evUrl,
          autoAttestVerified: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error ?? "Failed to submit evidence", "error");
        return;
      }
      setEvTitle("");
      setEvDesc("");
      await refresh();
      notify("Evidence verified and linked to Skill DNA!", "success");
    } finally {
      setSubmittingEv(false);
    }
  }

  async function handleLoadVc() {
    const res = await fetch("/api/skills/vc");
    const json = await res.json();
    setVcJson(JSON.stringify(json, null, 2));
  }

  function downloadVc() {
    if (!vcJson) return;
    const blob = new Blob([vcJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${profile?.handle ?? "student"}-w3c-vc.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <AppShell
      suite="student"
      title="Evidence-Gated Skill DNA & Vault"
      subtitle="Ingest live public GitHub repos OR submit Non-CS CAD, Lab, & Business portfolios. Mapped to ESCO / O*NET / NSQF."
    >
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Live GitHub Ingestion */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <GitBranch className="h-4 w-4 text-[var(--accent-primary)]" />
                Live GitHub REST API Ingestion
              </CardTitle>
              <CardDescription>
                Enter any public GitHub username. Measures commit coherence and real repositories instead of unreliable AI-code-detector percentages.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleGitHubIngest} className="flex gap-2">
                <Input
                  value={ghUser}
                  onChange={(e) => setGhUser(e.target.value)}
                  placeholder="Enter any GitHub handle (e.g. vercel, torvalds)"
                  required
                />
                <Button type="submit" disabled={ghLoading}>
                  {ghLoading ? "Syncing..." : "Ingest Repos"}
                </Button>
              </form>

              {ghReport && (
                <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">
                      @{ghReport.username} · {ghReport.publicRepos} public repos
                    </span>
                    <Badge variant="verified">
                      Commit Coherence: {ghReport.commitCoherenceScore}/100
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ghReport.detectedLanguages.map((l) => (
                      <Badge key={l.language} variant="observed">
                        {l.language} ({l.repoCount})
                      </Badge>
                    ))}
                  </div>
                  <div className="space-y-1 pt-1">
                    {ghReport.topRepos.slice(0, 3).map((r) => (
                      <a
                        key={r.fullName}
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between text-xs text-[var(--accent-primary)] hover:underline"
                      >
                        <span>{r.fullName} ({r.language})</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Non-CS & Academic Evidence Vault */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PlusCircle className="h-4 w-4 text-[var(--accent-secondary)]" />
                Non-CS & Portfolio Evidence Vault
              </CardTitle>
              <CardDescription>
                Upload CAD simulations, wet-lab assays, business decks, or competition awards for verification.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleEvidenceSubmit} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Select value={skillId} onChange={(e) => setSkillId(e.target.value)}>
                    {(ws?.skillTaxonomy ?? []).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.domain})
                      </option>
                    ))}
                  </Select>
                  <Select
                    value={sourceType}
                    onChange={(e) => setSourceType(e.target.value as EvidenceSourceType)}
                  >
                    <option value="cad_portfolio">CAD / Design Portfolio</option>
                    <option value="academic_lab">Graded Academic Lab</option>
                    <option value="certificate">Industry Certificate</option>
                    <option value="mentor_attestation">Mentor Attestation</option>
                    <option value="campus_event">Hackathon / Workshop</option>
                  </Select>
                </div>
                <Input
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="Artifact title (e.g. Turbine Blade FEA Mesh Report)"
                  required
                />
                <Textarea
                  value={evDesc}
                  onChange={(e) => setEvDesc(e.target.value)}
                  placeholder="Quantified outcome & verification notes..."
                  className="min-h-[68px]"
                  required
                />
                <div className="flex gap-2">
                  <Input
                    value={evUrl}
                    onChange={(e) => setEvUrl(e.target.value)}
                    placeholder="Artifact proof URL"
                    required
                  />
                  <Button type="submit" variant="verified" disabled={submittingEv}>
                    {submittingEv ? "Verifying..." : "Link & Verify"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Interactive React Flow Skill DNA Dependency Graph */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3">
            <div>
              <CardTitle>Interactive Skill DNA Dependency Graph</CardTitle>
              <CardDescription>
                Green = Verified (with active proof) · Blue = Observed/Evidence-Linked · Red = Expired
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={handleLoadVc}>
                <ShieldCheck className="h-4 w-4" />
                Inspect W3C VC JSON
              </Button>
              {vcJson && (
                <Button size="sm" onClick={downloadVc}>
                  <Download className="h-4 w-4" />
                  Download VC
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[340px] w-full rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden">
              <ReactFlow
                nodes={flowGraph.nodes}
                edges={flowGraph.edges}
                fitView
                proOptions={{ hideAttribution: true }}
              >
                <Background />
                <Controls />
              </ReactFlow>
            </div>

            {vcJson && (
              <pre className="mt-4 max-h-64 overflow-auto rounded-[var(--radius-md)] bg-slate-950 p-4 text-[11px] font-mono text-emerald-300">
                {vcJson}
              </pre>
            )}
          </CardContent>
        </Card>

        {/* Evidence Ledger + ESCO / O*NET / NSQF */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCode2 className="h-4 w-4 text-[var(--accent-primary)]" />
              Active Evidence Trail ({myEvidences.length} Proofs)
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {myEvidences.map((ev) => {
              const tax = ws?.skillTaxonomy.find((t) => t.id === ev.skillId);
              return (
                <div
                  key={ev.id}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{ev.title}</span>
                    <Badge variant={ev.state === "verified" ? "verified" : "warning"}>
                      <CheckCircle2 className="h-3 w-3" /> {ev.state}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)]">{ev.description}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[var(--ink-muted)]">
                    <span>
                      {ev.sourceType} · O*NET {tax?.onetCode ?? "15-1252"} · NSQF L{tax?.nsqfLevel ?? 6}
                    </span>
                    <span className="font-mono">#{ev.artifactHash.slice(0, 12)}</span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
