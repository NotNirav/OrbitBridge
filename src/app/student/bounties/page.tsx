"use client";

import { useState } from "react";
import { CheckCircle2, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrencyINR } from "@/lib/utils";

export default function StudentBountiesPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;
  const profile = data?.session.profile;

  const [selectedBountyId, setSelectedBountyId] = useState<string | null>(null);
  const [solutionSummary, setSolutionSummary] = useState("");
  const [artifactUrl, setArtifactUrl] = useState("https://github.com/vercel/next.js");
  const [submitting, setSubmitting] = useState(false);

  const mySubmissions =
    ws?.bountySubmissions.filter((s) => s.studentId === profile?.id) ?? [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBountyId) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/bounties/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bountyId: selectedBountyId,
          solutionSummary,
          repoOrArtifactUrl: artifactUrl,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error ?? "Submission failed", "error");
        return;
      }
      setSolutionSummary("");
      setSelectedBountyId(null);
      await refresh();
      notify("Micro-Bounty solution submitted for Industry Review!", "success");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AppShell
      suite="student"
      title="Industry Micro-Bounties"
      subtitle="Solve real engineering, data, CAD, and ops sprints from partner companies to earn Industry-Verified proof & fast-track shortlists."
    >
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2">
          {(ws?.bounties ?? []).map((b) => (
            <Card key={b.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="observed">{b.industryName}</Badge>
                  <Badge variant="verified">{formatCurrencyINR(b.rewardInr)}</Badge>
                </div>
                <CardTitle className="mt-1">{b.title}</CardTitle>
                <CardDescription>{b.problemBrief}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold uppercase text-[var(--ink-muted)]">
                    Evaluation Rubric · Awards {b.skillName}
                  </p>
                  <ul className="list-disc pl-4 text-xs text-[var(--ink-secondary)]">
                    {b.rubricCriteria.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>

                {selectedBountyId === b.id ? (
                  <form onSubmit={handleSubmit} className="space-y-2.5 pt-2 border-t">
                    <Textarea
                      value={solutionSummary}
                      onChange={(e) => setSolutionSummary(e.target.value)}
                      placeholder="Describe your implementation, benchmarks, and edge cases..."
                      required
                    />
                    <Input
                      value={artifactUrl}
                      onChange={(e) => setArtifactUrl(e.target.value)}
                      placeholder="GitHub PR / Artifact URL"
                      required
                    />
                    <div className="flex gap-2">
                      <Button type="submit" size="sm" variant="verified" disabled={submitting}>
                        {submitting ? "Submitting..." : "Submit Solution"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setSelectedBountyId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => setSelectedBountyId(b.id)}
                    className="w-full"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Accept & Submit Sprint Solution
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Micro-Bounty Submissions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {mySubmissions.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">
                No bounty submissions yet. Pick any sprint above to get started.
              </p>
            ) : (
              mySubmissions.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold">{s.bountyTitle}</p>
                    <p className="text-xs text-[var(--ink-secondary)]">{s.solutionSummary}</p>
                    {s.reviewerNote && (
                      <p className="text-xs text-[var(--status-verified)] mt-1">
                        Reviewer Note: {s.reviewerNote}
                      </p>
                    )}
                  </div>
                  <Badge
                    variant={
                      s.status === "verified_awarded" || s.status === "fast_tracked"
                        ? "verified"
                        : "observed"
                    }
                  >
                    <CheckCircle2 className="h-3 w-3" /> {s.status} ({s.rubricScore ?? 88}%)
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
