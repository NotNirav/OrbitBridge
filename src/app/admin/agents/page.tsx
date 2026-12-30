"use client";

import { useState } from "react";
import { Bot, CheckCircle2, Play, ShieldAlert, XCircle } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import type { AgentType } from "@/lib/engines/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const AGENTS: Array<{ type: AgentType; title: string; desc: string }> = [
  {
    type: "jd_demand_profiler",
    title: "JD Demand Profiler",
    desc: "Detects emerging skill shifts across active JDs & micro-bounties.",
  },
  {
    type: "placement_risk_forecaster",
    title: "Predictive Risk Forecaster",
    desc: "Flags cohorts missing verified proofs before drive deadlines.",
  },
  {
    type: "clash_free_scheduler",
    title: "Clash-Free Drive Scheduler",
    desc: "Reconciles auditorium, GPU lab, and recruiter drive slots.",
  },
  {
    type: "campus_ops_optimizer",
    title: "Campus Helpdesk & Ops Optimizer",
    desc: "Monitors helpdesk SLA bottlenecks blocking workshops & labs.",
  },
];

export default function AdminAgentsPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;
  const [runningAgent, setRunningAgent] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  async function triggerAgent(agentType: AgentType) {
    setRunningAgent(agentType);
    try {
      const res = await fetch("/api/agents/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ agentType }),
      });
      if (res.ok) {
        await refresh();
        notify("Agent proposal created in 'pending_human_review' state!", "success");
      }
    } finally {
      setRunningAgent(null);
    }
  }

  async function reviewProposal(proposalId: string, decision: "approved" | "overridden") {
    const reviewNote = notes[proposalId]?.trim();
    if (!reviewNote || reviewNote.length < 3) {
      notify("Enter a human review reason note before signing off.", "error");
      return;
    }
    const res = await fetch("/api/agents/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ proposalId, decision, reviewNote }),
    });
    if (res.ok) {
      await refresh();
      notify(`Proposal ${decision} and recorded in SHA-256 audit chain.`, "success");
    }
  }

  return (
    <AppShell
      suite="admin"
      title="Autonomous Agent Control Room"
      subtitle="'AI Helps, Human Decides': Every agent recommendation is queued as pending_human_review until a human officer approves or overrides."
    >
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AGENTS.map((ag) => (
            <Card key={ag.type} className="flex flex-col justify-between">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm">
                  <Bot className="h-4 w-4 text-[var(--accent-primary)]" />
                  {ag.title}
                </CardTitle>
                <CardDescription>{ag.desc}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  size="sm"
                  className="w-full"
                  disabled={runningAgent === ag.type}
                  onClick={() => triggerAgent(ag.type)}
                >
                  <Play className="h-3.5 w-3.5" />
                  {runningAgent === ag.type ? "Running..." : "Trigger Agent"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[var(--status-warning)]" />
              Mandatory Human-in-the-Loop Approval Queue
            </CardTitle>
            <CardDescription>
              No agent proposal can alter student candidacy or campus schedules without explicit human sign-off and reason note.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {(ws?.agentProposals ?? []).map((p) => (
              <div
                key={p.id}
                className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{p.title}</p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      Agent: {p.agentType} · Confidence: {Math.round(p.confidence * 100)}%
                    </p>
                  </div>
                  <Badge
                    variant={
                      p.status === "approved"
                        ? "verified"
                        : p.status === "overridden"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {p.status}
                  </Badge>
                </div>

                <p className="text-xs text-[var(--ink-secondary)]">{p.summary}</p>
                <div className="flex flex-wrap gap-1.5">
                  {p.reasonCodes.map((rc) => (
                    <Badge key={rc} variant="secondary" className="font-mono text-[10px]">
                      {rc}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs font-medium text-[var(--accent-primary)]">
                  Recommended Action: {p.recommendedAction}
                </p>

                {p.status === "pending_human_review" ? (
                  <div className="flex flex-wrap gap-2 pt-2 border-t">
                    <Input
                      value={notes[p.id] ?? ""}
                      onChange={(e) =>
                        setNotes((prev) => ({ ...prev, [p.id]: e.target.value }))
                      }
                      placeholder="Mandatory human approval / override note..."
                      className="flex-1 min-w-[220px]"
                    />
                    <Button
                      size="sm"
                      variant="verified"
                      onClick={() => reviewProposal(p.id, "approved")}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => reviewProposal(p.id, "overridden")}
                    >
                      <XCircle className="h-3.5 w-3.5" /> Override
                    </Button>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--ink-muted)] pt-1 border-t">
                    Reviewed by <strong>{p.reviewedBy}</strong>: &ldquo;{p.reviewNote}&rdquo;
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
