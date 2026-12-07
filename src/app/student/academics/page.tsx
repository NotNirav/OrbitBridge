"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, Sparkles, UploadCloud } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function StudentAcademicsPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;
  const profile = data?.session.profile;

  const [courseCode, setCourseCode] = useState("CS-411");
  const [notesText, setNotesText] = useState(
    "PostgreSQL Row-Level Security policies isolate tenant rows via auth.uid() membership lookups. Composite B-tree indexes on (tenant_id, created_at) cut p99 latency from 140ms to 11ms. Always validate migration rollbacks."
  );
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [studyPack, setStudyPack] = useState<{
    summary: string;
    flashcards: Array<{ front: string; back: string }>;
    vivaQuestions: string[];
    engine: string;
  } | null>(null);
  const [flippedCard, setFlippedCard] = useState<number | null>(null);

  // Lab Proof Submission
  const [labTitle, setLabTitle] = useState("");
  const [labSummary, setLabSummary] = useState("");
  const [labSkillId, setLabSkillId] = useState("sk-sql");
  const [labGrade, setLabGrade] = useState("A+");
  const [submittingLab, setSubmittingLab] = useState(false);

  const myLabs =
    ws?.academicSubmissions.filter((a) => a.studentId === profile?.id) ?? [];

  async function runCopilot(e: React.FormEvent) {
    e.preventDefault();
    setCopilotLoading(true);
    try {
      const res = await fetch("/api/academics/copilot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseCode, notesText }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error ?? "Study Copilot failed", "error");
        return;
      }
      setStudyPack(json);
      notify(`Generated flashcards & viva prep (${json.engine})`, "success");
    } finally {
      setCopilotLoading(false);
    }
  }

  async function submitLab(e: React.FormEvent) {
    e.preventDefault();
    setSubmittingLab(true);
    try {
      const res = await fetch("/api/academics/submit-lab", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode,
          title: labTitle,
          summary: labSummary,
          skillId: labSkillId,
          grade: labGrade,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error ?? "Lab submission failed", "error");
        return;
      }
      setLabTitle("");
      setLabSummary("");
      await refresh();
      notify("Graded Lab linked to Evidence Vault & Skill DNA verified!", "success");
    } finally {
      setSubmittingLab(false);
    }
  }

  return (
    <AppShell
      suite="student"
      title="Academic Hub & AI Study Copilot"
      subtitle="Turn lecture notes into grounded flashcards/viva prep, and convert graded coursework directly into Verified Skill DNA."
    >
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* AI Study Copilot */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" />
                AI Study Copilot
              </CardTitle>
              <CardDescription>
                Paste syllabus notes or lab briefs to generate grounded summaries, flashcards, and viva questions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={runCopilot} className="space-y-3">
                <Input
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  placeholder="Course Code (e.g. CS-411 or ME-402)"
                  required
                />
                <Textarea
                  value={notesText}
                  onChange={(e) => setNotesText(e.target.value)}
                  className="min-h-[120px]"
                  required
                />
                <Button type="submit" disabled={copilotLoading}>
                  <Sparkles className="h-4 w-4" />
                  {copilotLoading ? "Synthesizing..." : "Generate Study Pack & Viva Prep"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Submit Lab to Evidence Vault */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UploadCloud className="h-4 w-4 text-[var(--status-verified)]" />
                Submit Graded Lab → Skill Proof
              </CardTitle>
              <CardDescription>
                Course labs automatically enter your Evidence Vault and update your Skill DNA graph.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={submitLab} className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Select value={labSkillId} onChange={(e) => setLabSkillId(e.target.value)}>
                    {(ws?.skillTaxonomy ?? []).map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.domain})
                      </option>
                    ))}
                  </Select>
                  <Select value={labGrade} onChange={(e) => setLabGrade(e.target.value)}>
                    <option value="A+">Grade: A+</option>
                    <option value="A">Grade: A</option>
                    <option value="B+">Grade: B+</option>
                  </Select>
                </div>
                <Input
                  value={labTitle}
                  onChange={(e) => setLabTitle(e.target.value)}
                  placeholder="Lab Title (e.g. Distributed Lock Benchmark)"
                  required
                />
                <Textarea
                  value={labSummary}
                  onChange={(e) => setLabSummary(e.target.value)}
                  placeholder="Summarize methodology, metrics, and outcomes..."
                  required
                />
                <Button type="submit" variant="verified" disabled={submittingLab}>
                  {submittingLab ? "Linking Proof..." : "Submit Lab to Evidence Vault"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {studyPack && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Generated Study Pack ({courseCode})</CardTitle>
                <Badge variant="indigo">{studyPack.engine}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-[var(--ink-secondary)] rounded-[var(--radius-md)] bg-[var(--bg-canvas)] p-3.5 border border-[var(--border-subtle)]">
                {studyPack.summary}
              </p>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
                  Spaced-Repetition Flashcards (Click to Flip)
                </h4>
                <div className="grid gap-3 md:grid-cols-3">
                  {studyPack.flashcards.map((fc, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setFlippedCard(flippedCard === idx ? null : idx)}
                      className="text-left rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
                    >
                      <Badge variant="secondary" className="mb-2">
                        {flippedCard === idx ? "Answer" : `Card ${idx + 1} · Prompt`}
                      </Badge>
                      <p className="text-xs font-medium text-[var(--ink-primary)]">
                        {flippedCard === idx ? fc.back : fc.front}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2">
                  Viva Practice Questions
                </h4>
                <ul className="space-y-1.5 text-xs text-[var(--ink-secondary)] list-disc pl-5">
                  {studyPack.vivaQuestions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Verified Academic Coursework Submissions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {myLabs.map((lab) => (
              <div
                key={lab.id}
                className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">
                    {lab.courseCode}: {lab.title}
                  </span>
                  <Badge variant="verified">
                    <CheckCircle2 className="h-3 w-3" /> Grade {lab.grade}
                  </Badge>
                </div>
                <p className="text-xs text-[var(--ink-secondary)]">{lab.summary}</p>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  Linked Skill: {lab.skillName} · Evidence #{lab.evidenceId}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
