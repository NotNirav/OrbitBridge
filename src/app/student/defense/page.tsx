"use client";

import { useState } from "react";
import { CheckCircle2, Code2, Play, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { CodeDefenseQuestion, CodeDefenseSession } from "@/lib/engines/types";

export default function CodeDefensePage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;
  const profile = data?.session.profile;

  const [skillId, setSkillId] = useState("sk-docker");
  const [loadingStart, setLoadingStart] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [sessionState, setSessionState] = useState<{
    skillId: string;
    skillName: string;
    repoName: string;
    codeSnippet: string;
    questions: CodeDefenseQuestion[];
    engine: string;
  } | null>(null);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{
    session: CodeDefenseSession;
    engine: string;
  } | null>(null);

  const pastDefenses =
    ws?.codeDefenseSessions.filter((d) => d.studentId === profile?.id) ?? [];

  async function startDefense() {
    setLoadingStart(true);
    setResult(null);
    try {
      const res = await fetch("/api/defense/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skillId }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error ?? "Failed to start Code Defense", "error");
        return;
      }
      setSessionState(json);
      const initAns: Record<string, string> = {};
      json.questions.forEach((q: CodeDefenseQuestion) => {
        initAns[q.id] = "";
      });
      setAnswers(initAns);
    } finally {
      setLoadingStart(false);
    }
  }

  async function submitDefense(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionState) return;
    setEvaluating(true);
    try {
      const res = await fetch("/api/defense/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skillId: sessionState.skillId,
          repoName: sessionState.repoName,
          codeSnippet: sessionState.codeSnippet,
          questions: sessionState.questions,
          answers: sessionState.questions.map((q) => ({
            questionId: q.id,
            answer: answers[q.id] ?? "",
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error ?? "Evaluation failed", "error");
        return;
      }
      setResult(json);
      await refresh();
      notify(
        json.session.passed
          ? `Code Defense passed (${json.session.overallScore}%). Skill upgraded to Verified.`
          : `Score ${json.session.overallScore}%. Review feedback and retry.`,
        json.session.passed ? "success" : "info"
      );
    } finally {
      setEvaluating(false);
    }
  }

  return (
    <AppShell
      suite="student"
      title="AI Code Defense Verifier"
      subtitle="Verify genuine authorship via 3 repo-specific architectural and debugging questions instead of unreliable AI-code detectors."
    >
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code2 className="h-4 w-4 text-[var(--accent-primary)]" />
              Launch Contextual Defense Session
            </CardTitle>
            <CardDescription>
              Select a skill to defend. We pull real code/commits from your synced repo or capstone artifact.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <div className="w-72">
              <Select value={skillId} onChange={(e) => setSkillId(e.target.value)}>
                {(ws?.skillTaxonomy ?? []).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.domain})
                  </option>
                ))}
              </Select>
            </div>
            <Button onClick={startDefense} disabled={loadingStart}>
              <Play className="h-4 w-4" />
              {loadingStart ? "Generating Questions..." : "Start 3-Question Code Defense"}
            </Button>
          </CardContent>
        </Card>

        {sessionState && (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-5">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm">Artifact Under Defense</CardTitle>
                  <Badge variant="observed">{sessionState.repoName}</Badge>
                </div>
                <CardDescription>Engine: {sessionState.engine}</CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="rounded-[var(--radius-md)] bg-slate-950 p-4 text-xs font-mono text-sky-200 overflow-x-auto">
                  {sessionState.codeSnippet}
                </pre>
              </CardContent>
            </Card>

            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>Defend {sessionState.skillName}</CardTitle>
                <CardDescription>
                  Explain your design, concurrency, and testing decisions concisely (pass threshold: 70%).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={submitDefense} className="space-y-4">
                  {sessionState.questions.map((q, idx) => (
                    <div key={q.id} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-semibold text-[var(--ink-primary)]">
                          Q{idx + 1}. {q.prompt}
                        </label>
                        <Badge variant="secondary">{q.focusArea}</Badge>
                      </div>
                      <Textarea
                        value={answers[q.id] ?? ""}
                        onChange={(e) =>
                          setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Explain your architectural reasoning, invariants, or edge cases..."
                        required
                      />
                    </div>
                  ))}
                  <Button type="submit" variant="verified" disabled={evaluating}>
                    <ShieldCheck className="h-4 w-4" />
                    {evaluating ? "Evaluating Defense..." : "Submit Defense for Verification"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        )}

        {result && (
          <Card className="border-[var(--status-verified-border)]">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-[var(--status-verified)]" />
                  Defense Verdict: {result.session.overallScore}% (
                  {result.session.passed ? "PASSED · SKILL VERIFIED" : "NEEDS REVISION"})
                </CardTitle>
                <Badge variant={result.session.passed ? "verified" : "warning"}>
                  {result.engine} verifier
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {result.session.answers.map((a, idx: number) => (
                <div
                  key={a.questionId}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span>Question {idx + 1}</span>
                    <span>{a.score}/100</span>
                  </div>
                  <p className="text-[var(--ink-secondary)]">{a.feedback}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Auditable Defense Transcripts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {pastDefenses.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">
                No defenses completed yet. Start a session above to earn a Code-Defended badge.
              </p>
            ) : (
              pastDefenses.map((d) => (
                <div
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3"
                >
                  <div>
                    <p className="text-sm font-semibold">
                      {d.skillName} · {d.repoName}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Score: {d.overallScore}% · {d.answers.length} evaluated responses
                    </p>
                  </div>
                  <Badge variant={d.passed ? "verified" : "warning"}>
                    {d.passed ? "Verified (Defended)" : "Retry Available"}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
