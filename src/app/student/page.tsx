"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Briefcase,
  Map as MapIcon,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { resolveRoadmapTrack } from "@/lib/engines/roadmaps";
import {
  DotMatrixCard,
  GradientInsightCard,
  StageFunnelCard,
  StripedProgress,
} from "@/components/dashboard/bento-widgets";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDateTimeShort } from "@/lib/utils";

export default function StudentHomePage() {
  const { data, setCommandOpen } = useAppWorkspace();
  const profile = data?.session.profile;
  const ws = data?.workspace;

  const mySkills =
    ws?.studentSkills.filter((s) => s.studentId === profile?.id) ?? [];
  const evidenceLinked = mySkills.filter((s) => s.evidenceIds.length > 0);
  const verifiedSkills = mySkills.filter((s) => s.status === "verified");
  const defendedSkills = verifiedSkills.filter((s) => s.defended);
  const upcomingEvents = ws?.campusEvents ?? [];
  const upcomingDrives = ws?.drives ?? [];
  const myTickets =
    ws?.helpdeskTickets.filter((t) => t.requesterId === profile?.id) ?? [];
  const myAttempts =
    ws?.mockAttempts.filter((a) => a.studentId === profile?.id) ?? [];
  const activeRoadmap = resolveRoadmapTrack(
    ws?.roadmapProgress?.activeTrackId ?? "backend",
    mySkills,
    ws?.roadmapProgress ?? undefined
  );

  const mockScore = myAttempts[0]?.overallScore ?? 88;
  const verifiedPct =
    mySkills.length > 0
      ? Math.round((verifiedSkills.length / mySkills.length) * 100)
      : 0;
  const defendedPct =
    verifiedSkills.length > 0
      ? Math.round((defendedSkills.length / verifiedSkills.length) * 100)
      : 0;
  const streakDays = ws?.roadmapProgress?.streakDays ?? 6;

  return (
    <AppShell
      suite="student"
      title={`Overview, ${profile?.fullName?.split(" ")[0] ?? "Student"}`}
      subtitle={`${profile?.branch ?? "Engineering"} · CGPA ${profile?.cgpa?.toFixed(2) ?? "8.50"} · Target role: ${profile?.targetRole ?? "Cloud & Systems Engineer"}`}
    >
      <div className="space-y-6">
        {/* Row 1: Zentra Primary Bento Row (8-col Funnel + 4-col Striped Summary) */}
        <div className="grid gap-6 xl:grid-cols-12 items-stretch">
          <div className="xl:col-span-8 flex flex-col">
            <StageFunnelCard
              title="Skill verification progress"
              subtitle="Click any stage to inspect how your skills move from claimed to cryptographically verified."
              stages={[
                {
                  label: "Tracked skills",
                  value: `${mySkills.length}`,
                  pct: 100,
                  detail: `${mySkills.length} total skills mapped to your profile`,
                },
                {
                  label: "Proof linked",
                  value: `${evidenceLinked.length}`,
                  pct:
                    mySkills.length > 0
                      ? Math.round((evidenceLinked.length / mySkills.length) * 100)
                      : 70,
                  detail: `${evidenceLinked.length} skills backed by repos, labs, or portfolios`,
                },
                {
                  label: "Verified DNA",
                  value: `${verifiedSkills.length}`,
                  pct: Math.max(30, verifiedPct),
                  detail: `${verifiedPct}% of your Skill DNA is actively verified`,
                },
                {
                  label: "Code defended",
                  value: `${defendedSkills.length}`,
                  pct: Math.max(24, Math.round((defendedSkills.length / Math.max(1, mySkills.length)) * 100)),
                  detail: `${defendedSkills.length} skills passed live repo viva`,
                },
              ]}
              actionChips={[
                { label: "roadmaps", href: "/student/roadmaps" },
                { label: "code-defense", href: "/student/defense" },
                { label: "mock-drive", href: "/student/mock-drive" },
                { label: "resume", href: "/student/resume" },
              ]}
              onOpenCommand={() => setCommandOpen(true)}
            />
          </div>

          <div className="xl:col-span-4 rounded-[24px] border border-[var(--border-subtle)] bg-white p-6 shadow-[var(--shadow-sm)] flex flex-col justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold tracking-[-0.02em]">
                  Placement readiness
                </h2>
                <Link
                  href="/student/mock-drive"
                  className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  Run mock drive
                </Link>
              </div>
              <p className="font-display text-5xl font-semibold tracking-[-0.04em] tabular-nums pt-2">
                {mockScore}%
              </p>
              <p className="text-sm text-[var(--ink-muted)]">
                Latest combined Mock Drive diagnostic score
              </p>
            </div>

            <div className="space-y-4">
              <StripedProgress
                label="Verified Skill DNA"
                valueLabel={`${verifiedSkills.length} / ${mySkills.length}`}
                pct={verifiedPct}
                tone="green"
              />
              <StripedProgress
                label="Active Career Roadmap"
                valueLabel={`${activeRoadmap.stats.completionPct}%`}
                pct={activeRoadmap.stats.completionPct}
                tone="blue"
              />
              <StripedProgress
                label="Code-Defended Proofs"
                valueLabel={`${defendedSkills.length} / ${Math.max(1, verifiedSkills.length)}`}
                pct={defendedPct}
                tone="pink"
              />
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--ink-muted)]">
              <span>Active micro-bounties available</span>
              <Link
                href="/student/bounties"
                className="font-semibold text-[var(--ink-primary)] hover:underline inline-flex items-center gap-1"
              >
                <span>{ws?.bounties.length ?? 0} sprints</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>

        {/* Row 2: Secondary Zentra Bento Row (Active Roadmap + Dot Matrix Streak + Gradient Next Step) */}
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-12 items-stretch">
          <div className="xl:col-span-5 rounded-[24px] border border-[var(--border-subtle)] bg-white p-6 shadow-[var(--shadow-sm)] flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-semibold tracking-[-0.02em] flex items-center gap-2">
                  <MapIcon className="h-4 w-4 text-[var(--accent-primary)]" />
                  <span>{activeRoadmap.track.title}</span>
                </h2>
                <p className="text-sm text-[var(--ink-muted)]">
                  {activeRoadmap.stats.verifiedCount} nodes auto-verified from your Skill DNA
                </p>
              </div>
              <Button size="sm" asChild>
                <Link href="/student/roadmaps">Open tree</Link>
              </Button>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-[var(--ink-secondary)]">Track completion</span>
                <span className="font-semibold tabular-nums">
                  {activeRoadmap.stats.completionPct}%
                </span>
              </div>
              <Progress value={activeRoadmap.stats.completionPct} />
            </div>

            <div className="rounded-[16px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-[var(--ink-secondary)]">
                Next focus:{" "}
                <strong className="text-[var(--ink-primary)]">
                  {activeRoadmap.stats.nextRecommendedNode?.title ?? "Track complete"}
                </strong>
              </span>
              {activeRoadmap.stats.nextRecommendedNode && (
                <Link
                  href={activeRoadmap.stats.nextRecommendedNode.proveHref}
                  className="font-semibold text-[var(--accent-primary)] hover:underline text-xs"
                >
                  {activeRoadmap.stats.nextRecommendedNode.proveLabel} →
                </Link>
              )}
            </div>
          </div>

          <div className="xl:col-span-4 flex flex-col">
            <DotMatrixCard
              title="Weekly study & proof rhythm"
              primaryMetric={`${streakDays} days`}
              peakLabel="Active streak"
              deltaLabel="Verified nodes"
              deltaValue={`${verifiedSkills.length} active`}
              columns={[2, 3, 2, 5, 4, 3, 2]}
            />
          </div>

          <div className="md:col-span-2 xl:col-span-3 flex flex-col">
            <GradientInsightCard
              label="Next step"
              headline={`${verifiedPct}%`}
              summary="Verify one more skill via Code Defense or a Micro-Bounty to unlock top shortlists."
              ctaLabel="Start Code Defense"
              ctaHref="/student/defense"
            />
          </div>
        </div>

        {/* Row 3: Upcoming Campus Events & Active Placement Drives */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[var(--accent-primary)]" />
                  <span>Upcoming campus events</span>
                </CardTitle>
                <CardDescription>
                  Checking in via QR automatically adds verified skill evidence.
                </CardDescription>
              </div>
              <Button size="sm" variant="outline" asChild>
                <Link href="/student/campus">Manage campus</Link>
              </Button>
            </CardHeader>
            <CardContent className="divide-y divide-[var(--border-subtle)]">
              {upcomingEvents.map((ev) => {
                const checkedIn =
                  profile && ev.checkedInStudentIds.includes(profile.id);
                return (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{ev.title}</p>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5">
                        {ev.venueName} · {formatDateTimeShort(ev.startTime)} · Awards{" "}
                        <span className="font-medium text-[var(--ink-primary)]">
                          {ev.awardedSkillName}
                        </span>
                      </p>
                    </div>
                    {checkedIn ? (
                      <Badge variant="verified" className="shrink-0">
                        <CheckCircle2 className="h-3 w-3" /> Checked in
                      </Badge>
                    ) : (
                      <Badge variant="observed" className="shrink-0">
                        {ev.category}
                      </Badge>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-3">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-[var(--accent-indigo)]" />
                  <span>Active placement drives</span>
                </CardTitle>
                <CardDescription>
                  Inspect rule-by-rule eligibility and track open campus tickets.
                </CardDescription>
              </div>
              <Button size="sm" variant="outline" asChild>
                <Link href="/student/drives">Check eligibility</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="divide-y divide-[var(--border-subtle)]">
                {upcomingDrives.slice(0, 3).map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">
                        {d.companyName} · {d.roleTitle}
                      </p>
                      <p className="text-xs text-[var(--ink-muted)] mt-0.5 tabular-nums">
                        {d.packageLpa} LPA · {d.venueName} · {d.driveDate}
                      </p>
                    </div>
                    <Badge variant="secondary" className="shrink-0">
                      {d.status}
                    </Badge>
                  </div>
                ))}
              </div>
              {myTickets.length > 0 && (
                <div className="rounded-[16px] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-4 py-3 text-xs flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-[var(--ink-secondary)]">
                    <Clock className="h-3.5 w-3.5 text-[var(--status-warning)] shrink-0" />
                    <span>
                      Open ticket: <strong className="text-[var(--ink-primary)]">{myTickets[0].title}</strong>
                    </span>
                  </span>
                  <Badge variant="warning" className="shrink-0">
                    {myTickets[0].slaHours}h SLA
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Row 4: Full Evidence-Gated Skill DNA Snapshot */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3 flex-wrap">
            <div>
              <CardTitle>Your evidence-gated Skill DNA</CardTitle>
              <CardDescription>
                Skills only turn Verified when backed by active, non-expired proof.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" asChild>
                <Link href="/student/resume">Dynamic resume</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/student/skills">Open Skill Graph</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mySkills.map((sk) => (
              <div
                key={sk.id}
                className="rounded-[18px] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/55 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold truncate">
                    {sk.skillName}
                  </span>
                  <Badge
                    variant={
                      sk.status === "verified"
                        ? "verified"
                        : sk.status === "expired"
                          ? "danger"
                          : sk.status === "evidence_linked"
                            ? "indigo"
                            : "observed"
                    }
                    className="shrink-0"
                  >
                    {sk.status}
                  </Badge>
                </div>
                <Progress value={sk.proficiency} />
                <div className="flex items-center justify-between text-xs text-[var(--ink-muted)] tabular-nums">
                  <span>
                    {sk.domain} · {sk.proficiency}%
                  </span>
                  <span>
                    {sk.defended
                      ? "Code defended"
                      : `${sk.evidenceIds.length} proof${sk.evidenceIds.length === 1 ? "" : "s"}`}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
