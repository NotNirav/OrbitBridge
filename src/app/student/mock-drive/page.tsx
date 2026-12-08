"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Background, Controls, ReactFlow } from "@xyflow/react";
import {
  CheckCircle2,
  Play,
  Send,
  Terminal,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import {
  runCodeInSandboxWorker,
  type CodeRunnerExecutionResult,
} from "@/lib/integrations/code-runner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { MockDriveAttempt } from "@/lib/engines/types";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="h-[280px] flex items-center justify-center rounded-md border bg-slate-950 text-xs text-slate-400">
      Loading Monaco Code IDE...
    </div>
  ),
});

export default function MockDrivePage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;
  const profile = data?.session.profile;

  const aptQuestions = useMemo(
    () => ws?.mockQuestions.filter((q) => q.round === "aptitude") ?? [],
    [ws?.mockQuestions]
  );
  const codingQuestion = useMemo(
    () => ws?.mockQuestions.find((q) => q.round === "coding"),
    [ws?.mockQuestions]
  );

  // Round 1: Aptitude
  const [aptAnswers, setAptAnswers] = useState<Record<string, number>>({});
  const [aptScore, setAptScore] = useState<number>(85);

  // Round 2: Coding IDE
  const [code, setCode] = useState(
    codingQuestion?.starterCode ??
      `function solve(items) {\n  return items\n    .filter((x) => x.burnRate > 0 && x.stock / x.burnRate < 10)\n    .sort((a, b) => a.stock / a.burnRate - b.stock / b.burnRate)\n    .map((x) => x.sku);\n}`
  );
  const [codeResult, setCodeResult] = useState<CodeRunnerExecutionResult | null>(
    null
  );
  const [runningCode, setRunningCode] = useState(false);

  // Round 3: AI Technical Interviewer
  const [targetRole, setTargetRole] = useState(
    profile?.targetRole ?? "Full-Stack Cloud Engineer"
  );
  const [interviewQuestion, setInterviewQuestion] = useState(
    "Explain how you would prevent cross-tenant data leakage and handle retries in a distributed webhook queue."
  );
  const [interviewAnswer, setInterviewAnswer] = useState("");
  const [interviewEval, setInterviewEval] = useState<{
    score: number;
    feedback: string;
    followUpQuestion: string;
    engine: string;
  } | null>(null);
  const [evaluatingInt, setEvaluatingInt] = useState(false);

  const [finalReport, setFinalReport] = useState<MockDriveAttempt | null>(null);

  function gradeAptitude() {
    if (aptQuestions.length === 0) return;
    let correct = 0;
    aptQuestions.forEach((q) => {
      if (aptAnswers[q.id] === q.correctOptionIndex) correct += 1;
    });
    const pct = Math.round((correct / aptQuestions.length) * 100);
    setAptScore(pct);
    notify(`Round 1 Aptitude scored ${pct}% (${correct}/${aptQuestions.length})`, "success");
  }

  async function runWebWorkerTests() {
    setRunningCode(true);
    try {
      const tests = codingQuestion?.testCases ?? [
        {
          input: JSON.stringify([
            { sku: "A1", stock: 10, burnRate: 2 },
            { sku: "B2", stock: 50, burnRate: 2 },
          ]),
          expected: JSON.stringify(["A1"]),
          hidden: false,
        },
        {
          input: JSON.stringify([
            { sku: "C3", stock: 16, burnRate: 2 },
            { sku: "D4", stock: 9, burnRate: 3 },
          ]),
          expected: JSON.stringify(["D4", "C3"]),
          hidden: true,
        },
      ];
      const res = await runCodeInSandboxWorker(code, tests, 2500);
      setCodeResult(res);
      notify(
        `Web Worker Sandbox: ${res.passedCount}/${res.totalCount} test cases passed in ${res.runtimeMs}ms`,
        res.passedCount === res.totalCount ? "success" : "info"
      );
    } finally {
      setRunningCode(false);
    }
  }

  async function submitInterviewTurn() {
    if (!interviewAnswer.trim()) return;
    setEvaluatingInt(true);
    try {
      const res = await fetch("/api/mock-drive/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetRole,
          question: interviewQuestion,
          answer: interviewAnswer,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setInterviewEval(json);
        notify(`Round 3 Interview scored ${json.score}% (${json.engine})`, "success");
      }
    } finally {
      setEvaluatingInt(false);
    }
  }

  async function finalizeDiagnostic() {
    const codingPct = codeResult
      ? Math.round((codeResult.passedCount / Math.max(1, codeResult.totalCount)) * 100)
      : 85;
    const interviewPct = interviewEval?.score ?? 82;
    const res = await fetch("/api/mock-drive/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetRole,
        aptitudeScore: aptScore,
        codingScore: codingPct,
        interviewScore: interviewPct,
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setFinalReport(json.attempt);
      await refresh();
      notify("Diagnostic Report & Proof-Creating Learning Path generated!", "success");
    }
  }

  const latestAttempt =
    finalReport ??
    ws?.mockAttempts.find((a) => a.studentId === profile?.id) ??
    ws?.mockAttempts[0];

  const roadmapNodes = (latestAttempt?.roadmapSteps ?? []).map((st, i: number) => ({
    id: st.id,
    position: { x: 40 + i * 280, y: 60 },
    data: { label: `${st.title}\n[${st.skill} · ${st.status.toUpperCase()}]` },
    style: {
      width: 230,
      padding: 10,
      fontSize: 11,
      fontWeight: 600,
      borderRadius: 10,
      border: st.status === "done" ? "2px solid #059669" : "1.5px solid #2563eb",
      background: st.status === "done" ? "#ecfdf5" : "#eff6ff",
    },
  }));
  const roadmapSteps = latestAttempt?.roadmapSteps ?? [];
  const roadmapEdges = roadmapSteps
    .slice(0, -1)
    .map((st, i: number) => ({
      id: `re-${i}`,
      source: st.id,
      target: roadmapSteps[i + 1].id,
      animated: true,
    }));

  return (
    <AppShell
      suite="student"
      title="3-Round AI Mock Drive & Learning Path Canvas"
      subtitle="Round 1: Adaptive Aptitude · Round 2: Sandboxed Monaco Web Worker IDE · Round 3: AI Interviewer -> Wired to Micro-Bounties."
    >
      <div className="space-y-6">
        <Tabs defaultValue="round2">
          <TabsList>
            <TabsTrigger value="round1">Round 1: Aptitude</TabsTrigger>
            <TabsTrigger value="round2">Round 2: Monaco Machine Test</TabsTrigger>
            <TabsTrigger value="round3">Round 3: AI Technical Interview</TabsTrigger>
          </TabsList>

          <TabsContent value="round1">
            <Card>
              <CardHeader>
                <CardTitle>Round 1: Systems and Quantitative Aptitude</CardTitle>
                <CardDescription>Current Score: {aptScore}%</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {aptQuestions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4 space-y-2"
                  >
                    <p className="text-sm font-medium">
                      Q{idx + 1}. {q.prompt}
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {(q.options ?? []).map((opt, optIdx) => (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() =>
                            setAptAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                          className={`text-left rounded-[var(--radius-md)] border px-3 py-2 text-xs cursor-pointer ${
                            aptAnswers[q.id] === optIdx
                              ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] font-semibold"
                              : "border-[var(--border-subtle)] hover:bg-[var(--bg-canvas)]"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <Button onClick={gradeAptitude}>Score Round 1</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="round2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-[var(--accent-primary)]" />
                    Round 2: Monaco IDE and Sandboxed Web Worker Runner
                  </CardTitle>
                  <CardDescription>
                    {codingQuestion?.prompt ??
                      "Implement solve(items) to prioritize critical stockout SKUs."}
                  </CardDescription>
                </div>
                <Button onClick={runWebWorkerTests} disabled={runningCode} variant="verified">
                  <Play className="h-4 w-4" />
                  {runningCode ? "Executing in Sandbox..." : "Run Visible + Hidden Tests"}
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-strong)]">
                  <MonacoEditor
                    height="280px"
                    defaultLanguage="javascript"
                    theme="vs-dark"
                    value={code}
                    onChange={(val) => setCode(val ?? "")}
                    options={{ minimap: { enabled: false }, fontSize: 13 }}
                  />
                </div>

                {codeResult && (
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">
                        Sandbox Output: {codeResult.passedCount}/{codeResult.totalCount} Passed
                      </span>
                      <Badge variant={codeResult.timedOut ? "danger" : "observed"}>
                        {codeResult.runtimeMs} ms (2500ms timeout guard)
                      </Badge>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {codeResult.results.map((r) => (
                        <div
                          key={r.index}
                          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between font-semibold">
                            <span>
                              Case #{r.index + 1} {r.hidden ? "(Hidden)" : "(Visible)"}
                            </span>
                            {r.passed ? (
                              <CheckCircle2 className="h-4 w-4 text-[var(--status-verified)]" />
                            ) : (
                              <XCircle className="h-4 w-4 text-[var(--status-danger)]" />
                            )}
                          </div>
                          <p className="text-[var(--ink-muted)] font-mono truncate">
                            Out: {r.actual}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="round3">
            <Card>
              <CardHeader>
                <CardTitle>Round 3: AI Technical Interviewer</CardTitle>
                <CardDescription>
                  Tailored to your target role with real-time follow-up evaluation.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Target Role</label>
                  <Input
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                  />
                </div>
                <div className="rounded-[var(--radius-md)] bg-[var(--accent-soft)] p-3.5 text-sm font-medium text-[var(--ink-primary)]">
                  Interviewer: {interviewQuestion}
                </div>
                <Textarea
                  value={interviewAnswer}
                  onChange={(e) => setInterviewAnswer(e.target.value)}
                  placeholder="Type your architecture & debugging response..."
                  className="min-h-[110px]"
                />
                <div className="flex flex-wrap gap-2">
                  <Button onClick={submitInterviewTurn} disabled={evaluatingInt}>
                    <Send className="h-4 w-4" />
                    {evaluatingInt ? "Evaluating..." : "Submit Interview Answer"}
                  </Button>
                  <Button variant="verified" onClick={finalizeDiagnostic}>
                    Generate Diagnostic & Learning Roadmap
                  </Button>
                </div>

                {interviewEval && (
                  <div className="rounded-[var(--radius-md)] border border-[var(--status-verified-border)] bg-[var(--status-verified-bg)] p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between font-semibold text-[var(--status-verified)]">
                      <span>Score: {interviewEval.score}/100</span>
                      <span>Engine: {interviewEval.engine}</span>
                    </div>
                    <p className="text-[var(--ink-primary)]">{interviewEval.feedback}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setInterviewQuestion(interviewEval.followUpQuestion);
                        setInterviewAnswer("");
                      }}
                      className="text-[var(--accent-primary)] font-semibold hover:underline cursor-pointer"
                    >
                      Answer Follow-up: {interviewEval.followUpQuestion} →
                    </button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Diagnostic & Learning Path Canvas */}
        {latestAttempt && (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
              <div>
                <CardTitle>
                  Diagnostic Report & Proof-Creating Learning Path ({latestAttempt.overallScore}%)
                </CardTitle>
                <CardDescription>{latestAttempt.diagnosticSummary}</CardDescription>
              </div>
              <Button size="sm" asChild>
                <Link href="/student/bounties">Open Linked Micro-Bounties →</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="h-[210px] w-full rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden">
                <ReactFlow
                  nodes={roadmapNodes}
                  edges={roadmapEdges}
                  fitView
                  proOptions={{ hideAttribution: true }}
                >
                  <Background />
                  <Controls />
                </ReactFlow>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
