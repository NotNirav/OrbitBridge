"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Lock,
  Plus,
  Star,
  Target,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { formatDateShort } from "@/lib/utils";

export default function IndustryPlaybookPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;
  const tenant = data?.session.tenant;

  // Target State
  const [targetTitle, setTargetTitle] = useState("");
  const [targetCategory, setTargetCategory] = useState<
    "Hiring" | "Operations" | "Bounties"
  >("Hiring");
  const [targetCurrent, setTargetCurrent] = useState(2);
  const [targetGoal, setTargetGoal] = useState(10);
  const [targetUnit, setTargetUnit] = useState("hires");
  const [progressEdits, setProgressEdits] = useState<Record<string, number>>({});

  // Hiring Tactic State
  const [roleTitle, setRoleTitle] = useState("");
  const [sourcingTactic, setSourcingTactic] = useState("");
  const [mustVerify, setMustVerify] = useState(
    "AI Code Defense >= 80%, Verified Skill DNA"
  );
  const [stages, setStages] = useState(
    "15m Proof Walkthrough, 45m Architecture & Debugging"
  );
  const [offerPos, setOfferPos] = useState("");

  // Private Hirer Note State
  const [noteStudentId, setNoteStudentId] = useState(
    ws?.students[0]?.id ?? "stu-aarav"
  );
  const [noteTag, setNoteTag] = useState<
    "Strong Hire" | "Follow-Up Needed" | "Fast-Track Offer" | "Technical Deep-Dive"
  >("Strong Hire");
  const [noteBody, setNoteBody] = useState("");
  const [psRating, setPsRating] = useState(5);
  const [coRating, setCoRating] = useState(5);
  const [dfRating, setDfRating] = useState(4);
  const [cmRating, setCmRating] = useState(4);

  async function addTarget(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/industry/playbook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_target",
        title: targetTitle,
        category: targetCategory,
        currentValue: targetCurrent,
        targetValue: targetGoal,
        unit: targetUnit,
        quarter: "Q4 2026",
      }),
    });
    if (res.ok) {
      setTargetTitle("");
      await refresh();
      notify("Quarterly target added to Industry Playbook!", "success");
    }
  }

  async function updateTargetProgress(targetId: string, currentValue: number) {
    const res = await fetch("/api/industry/playbook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_target_progress",
        targetId,
        currentValue,
      }),
    });
    if (res.ok) {
      await refresh();
      notify("Target progress updated!", "success");
    }
  }

  async function addTactic(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/industry/playbook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_tactic",
        roleTitle,
        sourcingTactic,
        mustVerifySignals: mustVerify
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        interviewStages: stages
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        redFlags: ["Unverified claims without proof trail"],
        greenFlags: ["Code-defended repositories + Micro-Bounty wins"],
        offerPositioning: offerPos,
      }),
    });
    if (res.ok) {
      setRoleTitle("");
      setSourcingTactic("");
      setOfferPos("");
      await refresh();
      notify("Role hiring tactic saved!", "success");
    }
  }

  async function addHirerNote(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/industry/playbook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_hirer_note",
        studentId: noteStudentId,
        tag: noteTag,
        ratings: {
          problemSolving: psRating,
          codeOwnership: coRating,
          domainFit: dfRating,
          communication: cmRating,
        },
        note: noteBody,
      }),
    });
    if (res.ok) {
      setNoteBody("");
      await refresh();
      notify(
        `Private Hirer Note saved strictly inside ${tenant?.name ?? "your org"}!`,
        "success"
      );
    }
  }

  return (
    <AppShell
      suite="industry"
      title="Industry Hiring Playbook, Targets & Private Hirer Notes"
      subtitle={`Daily operational OKRs, repeatable role hiring tactics, and tenant-private candidate scorecards isolated to ${tenant?.name ?? "your organization"}.`}
    >
      <div className="space-y-6">
        <Tabs defaultValue="targets">
          <TabsList>
            <TabsTrigger value="targets">Quarterly Targets & OKRs</TabsTrigger>
            <TabsTrigger value="tactics">Hiring Tactics & Rubrics</TabsTrigger>
            <TabsTrigger value="notes">Private Hirer Notes</TabsTrigger>
          </TabsList>

          {/* Tab 1: Quarterly Targets */}
          <TabsContent value="targets" className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {(ws?.industryTargets ?? []).map((t) => {
                const pct = Math.min(
                  100,
                  Math.round((t.currentValue / Math.max(1, t.targetValue)) * 100)
                );
                const draftVal = progressEdits[t.id] ?? t.currentValue;
                return (
                  <Card key={t.id}>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant="observed">{t.category}</Badge>
                        <span className="text-[11px] text-[var(--ink-muted)]">
                          {t.quarter}
                        </span>
                      </div>
                      <CardTitle className="text-sm mt-1">{t.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-bold text-base">
                          {t.currentValue} / {t.targetValue} {t.unit}
                        </span>
                        <span className="text-[var(--status-verified)] font-semibold">
                          {pct}%
                        </span>
                      </div>
                      <Progress value={pct} />
                      <div className="flex gap-2 pt-1">
                        <Input
                          type="number"
                          step="0.5"
                          value={draftVal}
                          onChange={(e) =>
                            setProgressEdits((prev) => ({
                              ...prev,
                              [t.id]: Number(e.target.value),
                            }))
                          }
                          className="h-8 text-xs"
                        />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateTargetProgress(t.id, draftVal)}
                        >
                          Update
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Target className="h-4 w-4 text-[var(--accent-primary)]" />
                  Add New Quarterly Target
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form
                  onSubmit={addTarget}
                  className="grid gap-3 md:grid-cols-6 items-end"
                >
                  <div className="md:col-span-2 space-y-1">
                    <label className="text-xs font-medium">Target Title</label>
                    <Input
                      value={targetTitle}
                      onChange={(e) => setTargetTitle(e.target.value)}
                      placeholder="e.g. Cloud Security Hires"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Category</label>
                    <Select
                      aria-label="Target category"
                      value={targetCategory}
                      onChange={(e) =>
                        setTargetCategory(
                          e.target.value as "Hiring" | "Operations" | "Bounties"
                        )
                      }
                    >
                      <option value="Hiring">Hiring</option>
                      <option value="Operations">Operations</option>
                      <option value="Bounties">Bounties</option>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Current</label>
                    <Input
                      type="number"
                      value={targetCurrent}
                      onChange={(e) => setTargetCurrent(Number(e.target.value))}
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Goal ({targetUnit})</label>
                    <div className="flex gap-1.5">
                      <Input
                        type="number"
                        value={targetGoal}
                        onChange={(e) => setTargetGoal(Number(e.target.value))}
                        required
                      />
                      <Input
                        value={targetUnit}
                        onChange={(e) => setTargetUnit(e.target.value)}
                        className="w-20"
                        required
                      />
                    </div>
                  </div>
                  <Button type="submit">
                    <Plus className="h-3.5 w-3.5" /> Add OKR
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 2: Role Hiring Tactics */}
          <TabsContent value="tactics" className="space-y-5">
            <div className="grid gap-4 lg:grid-cols-2">
              {(ws?.hiringTactics ?? []).map((tac) => (
                <Card key={tac.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <ClipboardList className="h-4 w-4 text-[var(--accent-indigo)]" />
                        {tac.roleTitle}
                      </CardTitle>
                      <Badge variant="verified">Active Playbook</Badge>
                    </div>
                    <CardDescription>{tac.sourcingTactic}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div>
                      <p className="font-semibold text-[var(--ink-muted)] uppercase text-[10px] mb-1">
                        Must-Verify Signals
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {tac.mustVerifySignals.map((sig) => (
                          <Badge key={sig} variant="observed">
                            {sig}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--ink-muted)] uppercase text-[10px] mb-1">
                        Interview Loop Stages
                      </p>
                      <ol className="list-decimal pl-4 space-y-0.5 text-[var(--ink-secondary)]">
                        {tac.interviewStages.map((st) => (
                          <li key={st}>{st}</li>
                        ))}
                      </ol>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2 pt-1">
                      <div className="rounded bg-[var(--status-verified-bg)] p-2.5 border border-[var(--status-verified-border)]">
                        <p className="font-semibold text-[var(--status-verified)]">
                          Green Flags
                        </p>
                        {tac.greenFlags.map((g) => (
                          <p key={g}>• {g}</p>
                        ))}
                      </div>
                      <div className="rounded bg-[var(--status-danger-bg)] p-2.5 border border-[var(--status-danger-border)]">
                        <p className="font-semibold text-[var(--status-danger)]">
                          Red Flags
                        </p>
                        {tac.redFlags.map((r) => (
                          <p key={r}>• {r}</p>
                        ))}
                      </div>
                    </div>
                    <p className="text-[var(--ink-secondary)] pt-1 border-t">
                      <strong>Offer Positioning:</strong> {tac.offerPositioning}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm">
                  Create Reusable Role Hiring Tactic
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={addTactic} className="grid gap-3 md:grid-cols-2">
                  <Input
                    value={roleTitle}
                    onChange={(e) => setRoleTitle(e.target.value)}
                    placeholder="Role Title (e.g. Platform Reliability Engineer)"
                    required
                  />
                  <Input
                    value={offerPos}
                    onChange={(e) => setOfferPos(e.target.value)}
                    placeholder="Offer Positioning (e.g. 15 LPA + Infra Ownership)"
                    required
                  />
                  <Textarea
                    value={sourcingTactic}
                    onChange={(e) => setSourcingTactic(e.target.value)}
                    placeholder="Sourcing tactic & prioritization criteria..."
                    required
                  />
                  <div className="space-y-2">
                    <Input
                      value={mustVerify}
                      onChange={(e) => setMustVerify(e.target.value)}
                      placeholder="Must-verify signals (comma-separated)"
                      required
                    />
                    <Input
                      value={stages}
                      onChange={(e) => setStages(e.target.value)}
                      placeholder="Interview stages (comma-separated)"
                      required
                    />
                    <Button type="submit" className="w-full">
                      Save Hiring Tactic
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab 3: Private Hirer Notes */}
          <TabsContent value="notes" className="space-y-5">
            <div className="rounded-[var(--radius-md)] border border-[var(--status-verified-border)] bg-[var(--status-verified-bg)] px-4 py-2.5 text-xs text-[var(--status-verified)] flex items-center gap-2">
              <Lock className="h-4 w-4 shrink-0" />
              <span>
                <strong>Strict Multi-Tenant Privacy:</strong> Private Hirer Notes &
                scorecards are visible ONLY inside{" "}
                <strong>{tenant?.name}</strong>, never shared with students or rival companies.
              </span>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="lg:col-span-5">
                <CardHeader>
                  <CardTitle className="text-sm">
                    Record Private Candidate Scorecard & Note
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={addHirerNote} className="space-y-3">
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Select
                        value={noteStudentId}
                        onChange={(e) => setNoteStudentId(e.target.value)}
                      >
                        {(ws?.students ?? []).map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.fullName} ({s.branch})
                          </option>
                        ))}
                      </Select>
                      <Select
                        aria-label="Hirer note tag"
                        value={noteTag}
                        onChange={(e) =>
                          setNoteTag(
                            e.target.value as
                              | "Strong Hire"
                              | "Follow-Up Needed"
                              | "Fast-Track Offer"
                              | "Technical Deep-Dive"
                          )
                        }
                      >
                        <option value="Strong Hire">Strong Hire</option>
                        <option value="Fast-Track Offer">Fast-Track Offer</option>
                        <option value="Technical Deep-Dive">Technical Deep-Dive</option>
                        <option value="Follow-Up Needed">Follow-Up Needed</option>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <label className="space-y-1">
                        <span>Problem Solving (1–5)</span>
                        <Input
                          type="number"
                          min={1}
                          max={5}
                          value={psRating}
                          onChange={(e) => setPsRating(Number(e.target.value))}
                        />
                      </label>
                      <label className="space-y-1">
                        <span>Code Ownership (1–5)</span>
                        <Input
                          type="number"
                          min={1}
                          max={5}
                          value={coRating}
                          onChange={(e) => setCoRating(Number(e.target.value))}
                        />
                      </label>
                      <label className="space-y-1">
                        <span>Domain Fit (1–5)</span>
                        <Input
                          type="number"
                          min={1}
                          max={5}
                          value={dfRating}
                          onChange={(e) => setDfRating(Number(e.target.value))}
                        />
                      </label>
                      <label className="space-y-1">
                        <span>Communication (1–5)</span>
                        <Input
                          type="number"
                          min={1}
                          max={5}
                          value={cmRating}
                          onChange={(e) => setCmRating(Number(e.target.value))}
                        />
                      </label>
                    </div>

                    <Textarea
                      value={noteBody}
                      onChange={(e) => setNoteBody(e.target.value)}
                      placeholder="Internal interview debrief, strengths, or follow-up prompt..."
                      required
                    />
                    <Button type="submit" className="w-full" variant="verified">
                      <CheckCircle2 className="h-4 w-4" />
                      Save Private Hirer Note
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="lg:col-span-7">
                <CardHeader>
                  <CardTitle className="text-sm">
                    Team Hirer Notes ({ws?.hirerNotes.length ?? 0})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {(ws?.hirerNotes ?? []).map((n) => (
                    <div
                      key={n.id}
                      className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3.5 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-sm font-semibold">
                            {n.studentName}
                          </span>
                          <span className="text-xs text-[var(--ink-muted)] ml-2">
                            by {n.authorName} · {formatDateShort(n.createdAt)}
                          </span>
                        </div>
                        <Badge
                          variant={
                            n.tag === "Fast-Track Offer" || n.tag === "Strong Hire"
                              ? "verified"
                              : "warning"
                          }
                        >
                          {n.tag}
                        </Badge>
                      </div>
                      <p className="text-xs text-[var(--ink-secondary)]">{n.note}</p>
                      <div className="flex flex-wrap gap-2 text-[11px] text-[var(--ink-muted)]">
                        <span className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-amber-500" /> Problem Solving:{" "}
                          {n.ratings.problemSolving}/5
                        </span>
                        <span>Ownership: {n.ratings.codeOwnership}/5</span>
                        <span>Domain Fit: {n.ratings.domainFit}/5</span>
                        <span>Comms: {n.ratings.communication}/5</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
