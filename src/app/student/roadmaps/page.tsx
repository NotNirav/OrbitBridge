"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Background,
  Controls,
  ReactFlow,
  type Edge,
  type Node,
} from "@xyflow/react";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Flame,
  Map as MapIcon,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import {
  ROADMAP_CATALOG,
  resolveRoadmapTrack,
} from "@/lib/engines/roadmaps";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

export default function StudentRoadmapsPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const profile = data?.session.profile;
  const ws = data?.workspace;

  const mySkills = useMemo(
    () => ws?.studentSkills.filter((s) => s.studentId === profile?.id) ?? [],
    [ws?.studentSkills, profile?.id]
  );

  const roadmapProgress = ws?.roadmapProgress ?? undefined;
  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    roadmapProgress?.activeTrackId ?? "backend"
  );

  useEffect(() => {
    if (roadmapProgress?.activeTrackId) {
      setSelectedTrackId(roadmapProgress.activeTrackId);
    }
  }, [roadmapProgress?.activeTrackId]);

  const resolved = useMemo(
    () => resolveRoadmapTrack(selectedTrackId, mySkills, roadmapProgress),
    [selectedTrackId, mySkills, roadmapProgress]
  );

  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    resolved.nodes[0]?.id ?? ""
  );

  useEffect(() => {
    if (!resolved.nodes.some((n) => n.id === selectedNodeId)) {
      setSelectedNodeId(
        resolved.stats.nextRecommendedNode?.id ?? resolved.nodes[0]?.id ?? ""
      );
    }
  }, [resolved.nodes, resolved.stats.nextRecommendedNode, selectedNodeId]);

  const activeNode =
    resolved.nodes.find((n) => n.id === selectedNodeId) ?? resolved.nodes[0];

  const [noteDraft, setNoteDraft] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setNoteDraft(activeNode?.userNote ?? "");
  }, [activeNode?.id, activeNode?.userNote]);

  const flowData = useMemo(() => {
    const nodes: Node[] = resolved.nodes.map((n) => {
      const isSelected = n.id === activeNode?.id;
      const borderColor =
        n.status === "verified"
          ? "#059669"
          : n.status === "completed"
            ? "#0284c7"
            : n.status === "in_progress"
              ? "#d97706"
              : "#94a3b8";
      const bgColor =
        n.status === "verified"
          ? "#ecfdf5"
          : n.status === "completed"
            ? "#f0f9ff"
            : n.status === "in_progress"
              ? "#fffbeb"
              : "#ffffff";

      return {
        id: n.id,
        position: n.position,
        data: {
          label: `${n.title}\n[${
            n.status === "verified"
              ? "ORBITBRIDGE VERIFIED"
              : n.status.replace("_", " ").toUpperCase()
          }]`,
        },
        style: {
          width: 225,
          padding: 10,
          fontSize: 11,
          fontWeight: 600,
          borderRadius: 10,
          cursor: "pointer",
          border: isSelected ? `3px solid #2563eb` : `2px solid ${borderColor}`,
          background: bgColor,
          color: "#0f172a",
          boxShadow: isSelected
            ? "0 0 0 3px rgba(37, 99, 235, 0.18)"
            : "0 1px 3px rgba(15, 23, 42, 0.08)",
        },
      };
    });

    const edges: Edge[] = resolved.edges.map((e) => ({
      ...e,
      style: {
        stroke: e.animated ? "#059669" : "#94a3b8",
        strokeWidth: 2,
      },
    }));

    return { nodes, edges };
  }, [resolved, activeNode?.id]);

  async function selectTrack(trackId: string) {
    setSelectedTrackId(trackId);
    const res = await fetch("/api/student/roadmaps", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "select_track", trackId }),
    });
    if (res.ok) {
      await refresh();
    }
  }

  async function updateNode(
    status: "not_started" | "in_progress" | "completed",
    includeNote = true
  ) {
    if (!activeNode) return;
    setSaving(true);
    try {
      const res = await fetch("/api/student/roadmaps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_node",
          trackId: resolved.track.id,
          nodeId: activeNode.id,
          status,
          note: includeNote ? noteDraft : undefined,
        }),
      });
      if (res.ok) {
        await refresh();
        notify(`Saved '${activeNode.title}' as ${status.replace("_", " ")}.`, "success");
      } else {
        notify("Could not update roadmap progress.", "error");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      suite="student"
      title="Interactive Career Roadmaps (Open-Source Curricula)"
      subtitle="Free roadmap.sh-style skill trees wired directly to your Evidence-Gated Skill DNA. Nodes turn Verified automatically when you prove them."
    >
      <div className="space-y-6">
        {/* Track Selector Pills */}
        <div className="flex flex-wrap gap-2">
          {ROADMAP_CATALOG.map((track) => {
            const active = track.id === resolved.track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => selectTrack(track.id)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--accent-primary)]"
                }`}
              >
                {track.title}
              </button>
            );
          })}
        </div>

        {/* Daily Momentum KPI Bar */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>{resolved.track.title} Progress</CardDescription>
              <CardTitle className="text-2xl">{resolved.stats.completionPct}%</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5">
              <Progress value={resolved.stats.completionPct} />
              <p className="text-xs text-[var(--ink-muted)]">
                {resolved.stats.completedOrVerifiedCount} of {resolved.stats.totalNodes} nodes complete
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Daily Study Streak</CardDescription>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Flame className="h-5 w-5 text-[var(--status-warning)]" />
                {roadmapProgress?.streakDays ?? 1} Days
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[var(--ink-muted)]">
              +{resolved.stats.inProgressCount} active node(s) in progress
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Auto-Verified Skill Nodes</CardDescription>
              <CardTitle className="text-2xl text-[var(--status-verified)]">
                {resolved.stats.verifiedCount}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[var(--ink-muted)]">
              Synced live from GitHub, Defense & Labs
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Next Recommended Step</CardDescription>
              <CardTitle className="text-sm truncate">
                {resolved.stats.nextRecommendedNode?.title ?? "All Track Nodes Complete!"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {resolved.stats.nextRecommendedNode && (
                <button
                  type="button"
                  onClick={() =>
                    setSelectedNodeId(resolved.stats.nextRecommendedNode!.id)
                  }
                  className="text-xs font-semibold text-[var(--accent-primary)] hover:underline cursor-pointer"
                >
                  Inspect Node →
                </button>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Interactive Skill Tree + Side Inspector */}
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-8">
            <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <MapIcon className="h-4 w-4 text-[var(--accent-primary)]" />
                  {resolved.track.title} Skill Tree
                </CardTitle>
                <CardDescription>{resolved.track.summary}</CardDescription>
              </div>
              <Badge variant="observed">{resolved.track.badge}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2 text-[11px]">
                <Badge variant="verified">Green = OrbitBridge Verified</Badge>
                <Badge variant="observed">Blue = Completed</Badge>
                <Badge variant="warning">Amber = In Progress</Badge>
                <Badge variant="secondary">Gray = Not Started</Badge>
              </div>

              <div className="h-[360px] w-full rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] overflow-hidden">
                <ReactFlow
                  nodes={flowData.nodes}
                  edges={flowData.edges}
                  onNodeClick={(_e, node) => setSelectedNodeId(node.id)}
                  fitView
                  proOptions={{ hideAttribution: true }}
                >
                  <Background />
                  <Controls />
                </ReactFlow>
              </div>
            </CardContent>
          </Card>

          {/* Node Inspector */}
          {activeNode && (
            <Card className="lg:col-span-4 flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="secondary">{activeNode.phase}</Badge>
                  <Badge
                    variant={
                      activeNode.status === "verified"
                        ? "verified"
                        : activeNode.status === "completed"
                          ? "observed"
                          : activeNode.status === "in_progress"
                            ? "warning"
                            : "secondary"
                    }
                  >
                    {activeNode.autoVerified ? "Auto-Verified Proof" : activeNode.status.replace("_", " ")}
                  </Badge>
                </div>
                <CardTitle className="mt-1">{activeNode.title}</CardTitle>
                <CardDescription>{activeNode.description}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Free OSS Resources */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Free Open-Source Study Links
                  </p>
                  {activeNode.resources.map((res) => (
                    <a
                      key={res.url}
                      href={res.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium text-[var(--accent-primary)] hover:bg-[var(--accent-soft)]"
                    >
                      <span>{res.label}</span>
                      <span className="flex items-center gap-1 text-[10px] text-[var(--ink-muted)]">
                        {res.source} <ExternalLink className="h-3 w-3" />
                      </span>
                    </a>
                  ))}
                </div>

                {/* Progress Controls */}
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Update Node Status
                  </p>
                  {activeNode.autoVerified ? (
                    <div className="rounded-[var(--radius-md)] border border-[var(--status-verified-border)] bg-[var(--status-verified-bg)] p-2.5 text-xs text-[var(--status-verified)] flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>
                        Automatically verified from your active Skill DNA evidence!
                      </span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-1.5">
                      {(["not_started", "in_progress", "completed"] as const).map(
                        (st) => (
                          <Button
                            key={st}
                            size="sm"
                            variant={activeNode.status === st ? "default" : "outline"}
                            disabled={saving}
                            onClick={() => updateNode(st, true)}
                            className="text-[11px] px-2"
                          >
                            {st === "not_started"
                              ? "Todo"
                              : st === "in_progress"
                                ? "Learning"
                                : "Done"}
                          </Button>
                        )
                      )}
                    </div>
                  )}
                </div>

                {/* Personal Study Notes */}
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Personal Study Notes
                  </p>
                  <Textarea
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="Save key commands, edge cases, or revision takeaways..."
                    className="min-h-[78px]"
                  />
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={saving}
                    onClick={() =>
                      updateNode(
                        activeNode.status === "verified" ||
                          activeNode.status === "completed"
                          ? "completed"
                          : activeNode.status === "in_progress"
                            ? "in_progress"
                            : "in_progress",
                        true
                      )
                    }
                    className="w-full"
                  >
                    Save Study Note
                  </Button>
                </div>

                {/* Prove This Skill Deep-Link */}
                <div className="pt-2 border-t">
                  <Button className="w-full" variant="verified" asChild>
                    <Link href={activeNode.proveHref}>
                      {activeNode.autoVerified ? (
                        <ShieldCheck className="h-4 w-4" />
                      ) : (
                        <Sparkles className="h-4 w-4" />
                      )}
                      {activeNode.proveLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AppShell>
  );
}
