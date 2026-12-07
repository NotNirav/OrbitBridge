"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, QrCode, Users } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export default function IndustryTalentPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;

  const [selectedSkill, setSelectedSkill] = useState("sk-ts");
  const [minCgpa, setMinCgpa] = useState(7.0);
  const [matches, setMatches] = useState<any[]>([]);
  const [driveId, setDriveId] = useState(ws?.drives[0]?.id ?? "drv-nexus-1");

  async function searchTalent() {
    const res = await fetch(
      `/api/industry/talent?skills=${encodeURIComponent(selectedSkill)}&minCgpa=${minCgpa}`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const json = await res.json();
      setMatches(json.matches ?? []);
    }
  }

  useEffect(() => {
    searchTalent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSkill, minCgpa, data?.session.tenant.id]);

  async function updatePipeline(
    studentId: string,
    status: "shortlisted" | "interviewing" | "offered"
  ) {
    const res = await fetch("/api/industry/talent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        driveId: driveId || ws?.drives[0]?.id || "drv-nexus-1",
        studentId,
        status,
      }),
    });
    if (res.ok) {
      await refresh();
      notify(`Candidate updated to '${status}' in hiring pipeline!`, "success");
    }
  }

  return (
    <AppShell
      suite="industry"
      title="Explainable Verified Talent Discovery & Hiring Pipeline"
      subtitle="Zero secret black-box ranking: every candidate score displays plain-language Reason Codes and clickable cryptographic proof trails."
    >
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[var(--accent-primary)]" />
              Filter Multi-Campus Verified Talent
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1">
              <label className="text-xs font-medium">Required Verified Skill</label>
              <Select
                value={selectedSkill}
                onChange={(e) => setSelectedSkill(e.target.value)}
              >
                {(ws?.skillTaxonomy ?? []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.domain})
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Minimum CGPA</label>
              <Input
                type="number"
                step="0.25"
                value={minCgpa}
                onChange={(e) => setMinCgpa(Number(e.target.value))}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Target Hiring Drive</label>
              <Select value={driveId} onChange={(e) => setDriveId(e.target.value)}>
                {(ws?.drives ?? []).map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.companyName} — {d.roleTitle}
                  </option>
                ))}
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 md:grid-cols-2">
          {matches.slice(0, 8).map((m) => (
            <Card key={m.student.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {m.student.fullName}
                      <Badge variant="verified">{m.matchScore}% Match</Badge>
                    </CardTitle>
                    <CardDescription>
                      {m.student.branch} · CGPA {m.student.cgpa?.toFixed(2)} · Confidence:{" "}
                      {m.confidence.toUpperCase()}
                    </CardDescription>
                  </div>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/passport/${m.student.handle}`}>
                      <QrCode className="h-3.5 w-3.5" />
                      Passport
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {m.reasonCodes.map((rc: string) => (
                    <Badge key={rc} variant="secondary" className="font-mono text-[10px]">
                      {rc}
                    </Badge>
                  ))}
                </div>

                <ul className="space-y-1 text-xs text-[var(--ink-secondary)]">
                  {m.factors.map((f: string, idx: number) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-verified)] shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                {m.evidenceLinks.length > 0 && (
                  <div className="space-y-1 pt-1 border-t">
                    <p className="text-[11px] font-semibold text-[var(--ink-muted)]">
                      Clickable Proof Trail:
                    </p>
                    {m.evidenceLinks.slice(0, 2).map((ev: any) => (
                      <a
                        key={ev.evidenceId}
                        href={ev.proofUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between text-xs text-[var(--accent-primary)] hover:underline"
                      >
                        <span className="truncate">{ev.title}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-2 border-t">
                  <Button
                    size="sm"
                    onClick={() => updatePipeline(m.student.id, "shortlisted")}
                  >
                    Shortlist
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updatePipeline(m.student.id, "interviewing")}
                  >
                    Schedule Interview
                  </Button>
                  <Button
                    size="sm"
                    variant="verified"
                    onClick={() => updatePipeline(m.student.id, "offered")}
                  >
                    Extend Offer
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
