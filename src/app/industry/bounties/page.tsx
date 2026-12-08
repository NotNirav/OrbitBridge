"use client";

import { useState } from "react";
import { CheckCircle2, Layers, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrencyINR } from "@/lib/utils";
import type { IndustryBounty } from "@/lib/engines/types";

export default function IndustryBountiesPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;

  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState<"CS" | "ECE" | "Mechanical" | "Biotech" | "Business" | "Data">("CS");
  const [skillId, setSkillId] = useState("sk-ts");
  const [rewardInr, setRewardInr] = useState(15000);
  const [brief, setBrief] = useState("");
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  async function createBounty(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/bounties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        domain,
        skillId,
        rewardInr,
        problemBrief: brief,
        rubricCriteria: [
          "Reproducible test suite or empirical verification",
          "Clean architecture & documented edge cases",
        ],
      }),
    });
    if (res.ok) {
      setTitle("");
      setBrief("");
      await refresh();
      notify("R&D Micro-Bounty published to Campus Ecosystem!", "success");
    }
  }

  async function reviewSubmission(
    submissionId: string,
    decision: "verified_awarded" | "fast_tracked"
  ) {
    const reviewerNote =
      reviewNotes[submissionId]?.trim() ||
      "Verified engineering quality; awarded Industry-Verified skill proof.";
    const res = await fetch("/api/bounties/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        submissionId,
        decision,
        rubricScore: 94,
        reviewerNote,
      }),
    });
    if (res.ok) {
      await refresh();
      notify(
        decision === "fast_tracked"
          ? "Awarded Industry Proof AND Fast-Tracked candidate to Hiring Pipeline!"
          : "Industry-Verified Skill Proof awarded!",
        "success"
      );
    }
  }

  return (
    <AppShell
      suite="industry"
      title="R&D Micro-Bounties & Sprint Review"
      subtitle="Turn real operational or product backlogs into scoped campus sprints; award Industry-Verified proof & fast-track top solvers."
    >
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[var(--accent-primary)]" />
                Publish New Campus Micro-Bounty
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={createBounty} className="space-y-3">
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Sprint title (e.g. Zero-Downtime Postgres Partition Migrator)"
                  required
                />
                <div className="grid gap-2 sm:grid-cols-2">
                  <Select
                    aria-label="Bounty domain"
                    value={domain}
                    onChange={(e) =>
                      setDomain(e.target.value as IndustryBounty["domain"])
                    }
                  >
                    <option value="CS">CS</option>
                    <option value="Data">Data</option>
                    <option value="Mechanical">Mechanical / CAD</option>
                    <option value="ECE">ECE / Embedded</option>
                    <option value="Business">Business Ops</option>
                    <option value="Biotech">Biotech</option>
                  </Select>
                  <Input
                    type="number"
                    value={rewardInr}
                    onChange={(e) => setRewardInr(Number(e.target.value))}
                    placeholder="Reward INR"
                    required
                  />
                </div>
                <Select value={skillId} onChange={(e) => setSkillId(e.target.value)}>
                  {(ws?.skillTaxonomy ?? []).map((t) => (
                    <option key={t.id} value={t.id}>
                      Awards: {t.name}
                    </option>
                  ))}
                </Select>
                <Textarea
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="Describe the engineering or operational bottleneck..."
                  required
                />
                <Button type="submit" className="w-full">
                  Publish Micro-Bounty
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Incoming Campus Submissions</CardTitle>
              <CardDescription>
                Review student artifacts and award verified Skill DNA or fast-track directly to interview shortlists.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {(ws?.bountySubmissions ?? []).map((s) => (
                <div
                  key={s.id}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">
                        {s.studentName} · {s.bountyTitle}
                      </p>
                      <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                        {s.solutionSummary}
                      </p>
                    </div>
                    <Badge
                      variant={
                        s.status === "fast_tracked" || s.status === "verified_awarded"
                          ? "verified"
                          : "observed"
                      }
                    >
                      {s.status} ({s.rubricScore ?? 88}%)
                    </Badge>
                  </div>

                  {s.status === "submitted" && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t">
                      <Input
                        value={reviewNotes[s.id] ?? ""}
                        onChange={(e) =>
                          setReviewNotes((prev) => ({ ...prev, [s.id]: e.target.value }))
                        }
                        placeholder="Reviewer feedback note..."
                        className="flex-1 min-w-[200px]"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => reviewSubmission(s.id, "verified_awarded")}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Award Proof
                      </Button>
                      <Button
                        size="sm"
                        variant="verified"
                        onClick={() => reviewSubmission(s.id, "fast_tracked")}
                      >
                        <Zap className="h-3.5 w-3.5" /> Fast-Track to Drive
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Your Active Bounties ({ws?.bounties.length ?? 0})</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2">
            {(ws?.bounties ?? []).map((b) => (
              <div
                key={b.id}
                className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3.5 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-semibold">{b.title}</p>
                  <p className="text-xs text-[var(--ink-muted)]">
                    {b.domain} · Awards {b.skillName}
                  </p>
                </div>
                <Badge variant="verified">{formatCurrencyINR(b.rewardInr)}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
