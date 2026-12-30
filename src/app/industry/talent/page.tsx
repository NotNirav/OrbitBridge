"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Lock, QrCode, StickyNote, Users } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { ExplainableTalentMatch } from "@/lib/engines/matcher";
import type { HirerNote } from "@/lib/engines/types";

export default function IndustryTalentPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;

  const [selectedSkill, setSelectedSkill] = useState("sk-ts");
  const [minCgpa, setMinCgpa] = useState(7.0);
  const [matches, setMatches] = useState<ExplainableTalentMatch[]>([]);
  const [driveId, setDriveId] = useState(ws?.drives[0]?.id ?? "drv-nexus-1");
  const [noteOpenId, setNoteOpenId] = useState<string | null>(null);
  const [noteTag, setNoteTag] = useState<HirerNote["tag"]>("Strong Hire");
  const [noteText, setNoteText] = useState("");

  const searchTalent = useCallback(async () => {
    const res = await fetch(
      `/api/industry/talent?skills=${encodeURIComponent(selectedSkill)}&minCgpa=${minCgpa}`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const json: { matches?: ExplainableTalentMatch[] } = await res.json();
      setMatches(json.matches ?? []);
    }
  }, [selectedSkill, minCgpa]);

  useEffect(() => {
    void searchTalent();
  }, [searchTalent, data?.session.tenant.id]);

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

  async function saveQuickHirerNote(studentId: string) {
    if (noteText.trim().length < 5) {
      notify("Enter at least 5 characters for your private hirer note.", "error");
      return;
    }
    const res = await fetch("/api/industry/playbook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_hirer_note",
        studentId,
        tag: noteTag,
        ratings: {
          problemSolving: 5,
          codeOwnership: 4,
          domainFit: 5,
          communication: 4,
        },
        note: noteText.trim(),
      }),
    });
    if (res.ok) {
      setNoteText("");
      setNoteOpenId(null);
      await refresh();
      notify("Private Hirer Note saved to your organization's Playbook!", "success");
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
                    {d.companyName} · {d.roleTitle}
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
                    {m.evidenceLinks.slice(0, 2).map((ev) => (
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
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      setNoteOpenId(noteOpenId === m.student.id ? null : m.student.id)
                    }
                  >
                    <StickyNote className="h-3.5 w-3.5" />
                    Private Note (
                    {ws?.hirerNotes.filter((n) => n.studentId === m.student.id).length ?? 0})
                  </Button>
                </div>

                {ws?.hirerNotes
                  .filter((n) => n.studentId === m.student.id)
                  .slice(0, 1)
                  .map((n) => (
                    <div
                      key={n.id}
                      className="rounded-[var(--radius-md)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] p-2.5 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold flex items-center gap-1 text-[var(--ink-primary)]">
                          <Lock className="h-3 w-3 text-[var(--status-verified)]" />
                          Team Note ({n.authorName})
                        </span>
                        <Badge variant="verified">{n.tag}</Badge>
                      </div>
                      <p className="text-[var(--ink-secondary)]">{n.note}</p>
                    </div>
                  ))}

                {noteOpenId === m.student.id && (
                  <div className="space-y-2 pt-2 border-t">
                    <Select
                      aria-label="Private hirer note tag"
                      value={noteTag}
                      onChange={(e) => setNoteTag(e.target.value as HirerNote["tag"])}
                      className="h-8 text-xs"
                    >
                      <option value="Strong Hire">Strong Hire</option>
                      <option value="Fast-Track Offer">Fast-Track Offer</option>
                      <option value="Technical Deep-Dive">Technical Deep-Dive</option>
                      <option value="Follow-Up Needed">Follow-Up Needed</option>
                    </Select>
                    <Textarea
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      placeholder="Private org-only scorecard note..."
                      className="min-h-[68px]"
                    />
                    <Button
                      size="sm"
                      variant="verified"
                      onClick={() => saveQuickHirerNote(m.student.id)}
                    >
                      Save Org-Private Note
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
