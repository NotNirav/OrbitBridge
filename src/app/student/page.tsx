"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CalendarDays,
  CheckCircle2,
  Clock,
  Code2,
  FileText,
  Flame,
  GitBranch,
  Map as MapIcon,
  QrCode,
  Terminal,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { resolveRoadmapTrack } from "@/lib/engines/roadmaps";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { formatDateTimeShort } from "@/lib/utils";

export default function StudentHomePage() {
  const { data } = useAppWorkspace();
  const profile = data?.session.profile;
  const ws = data?.workspace;

  const mySkills =
    ws?.studentSkills.filter((s) => s.studentId === profile?.id) ?? [];
  const verifiedSkills = mySkills.filter((s) => s.status === "verified");
  const defendedCount = verifiedSkills.filter((s) => s.defended).length;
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

  return (
    <AppShell
      suite="student"
      title={`Welcome back, ${profile?.fullName ?? "Student"}`}
      subtitle={`${profile?.branch ?? "Engineering"} · CGPA ${profile?.cgpa?.toFixed(2) ?? "8.50"} · Target: ${profile?.targetRole ?? "Cloud & Systems Engineer"}`}
    >
      <div className="space-y-6">
        {/* Top KPI Row */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Verified Skill DNA</CardDescription>
              <CardTitle className="text-3xl tabular-nums">
                {verifiedSkills.length} / {mySkills.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Progress
                value={
                  mySkills.length > 0
                    ? (verifiedSkills.length / mySkills.length) * 100
                    : 0
                }
              />
              <p className="text-xs text-[var(--ink-muted)]">
                {defendedCount} Code-Defended · Zero unverified claims
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Latest Mock Drive Score</CardDescription>
              <CardTitle className="text-3xl tabular-nums">
                {myAttempts[0]?.overallScore ?? 88}%
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-[var(--ink-muted)]">
                Aptitude + Monaco WebWorker + AI Interviewer
              </p>
              <Link
                href="/student/mock-drive"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Launch 3-Round Mock Drive <ArrowRight className="h-3 w-3" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Active Micro-Bounties</CardDescription>
              <CardTitle className="text-3xl tabular-nums">{ws?.bounties.length ?? 0}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-[var(--ink-muted)]">
                Earn Industry-Verified proof & fast-track shortlists
              </p>
              <Link
                href="/student/bounties"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                Explore Bounties <ArrowRight className="h-3 w-3" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Public Skill Passport</CardDescription>
              <CardTitle className="text-lg truncate">
                /passport/{profile?.handle ?? "aarav-sharma"}
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-2">
              <Badge variant="verified" className="whitespace-nowrap shrink-0">
                W3C VC Ready
              </Badge>
              <Button size="sm" variant="outline" asChild>
                <Link href={`/passport/${profile?.handle ?? "aarav-sharma"}`}>
                  <QrCode className="h-3.5 w-3.5" />
                  Open
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Active Career Roadmap & Daily Momentum */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-3 pb-3">
            <div>
              <CardTitle className="flex items-center gap-2">
                <MapIcon className="h-4 w-4 text-[var(--accent-primary)]" />
                Active Career Roadmap: {activeRoadmap.track.title}
              </CardTitle>
              <CardDescription>
                {activeRoadmap.track.badge} · {activeRoadmap.stats.verifiedCount} nodes auto-verified from Skill DNA
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="warning">
                <Flame className="h-3 w-3" /> {ws?.roadmapProgress?.streakDays ?? 1}-Day Streak
              </Badge>
              <Button size="sm" asChild>
                <Link href="/student/roadmaps">
                  Open Interactive Tree <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-12 items-center">
            <div className="md:col-span-5 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span>Track Completion</span>
                <span>{activeRoadmap.stats.completionPct}%</span>
              </div>
              <Progress value={activeRoadmap.stats.completionPct} />
            </div>
            <div className="md:col-span-7 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] bg-[var(--bg-canvas)] border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs">
              <span>
                <strong>Daily Focus:</strong>{" "}
                {activeRoadmap.stats.nextRecommendedNode?.title ??
                  "All track nodes complete!"}
              </span>
              {activeRoadmap.stats.nextRecommendedNode && (
                <Link
                  href={activeRoadmap.stats.nextRecommendedNode.proveHref}
                  className="font-semibold text-[var(--accent-primary)] hover:underline"
                >
                  {activeRoadmap.stats.nextRecommendedNode.proveLabel} →
                </Link>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Quick Action Strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/student/skills"
            className="flex items-center justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-primary)] transition-colors"
          >
            <div className="flex items-center gap-3">
              <GitBranch className="h-5 w-5 text-[var(--accent-primary)]" />
              <div>
                <p className="text-sm font-semibold">Sync GitHub / Non-CS Vault</p>
                <p className="text-xs text-[var(--ink-muted)]">Ingest repos or CAD/lab proofs</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--ink-muted)]" />
          </Link>

          <Link
            href="/student/defense"
            className="flex items-center justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-primary)] transition-colors"
          >
            <div className="flex items-center gap-3">
              <Code2 className="h-5 w-5 text-[var(--accent-indigo)]" />
              <div>
                <p className="text-sm font-semibold">AI Code Defense</p>
                <p className="text-xs text-[var(--ink-muted)]">Defend code to unlock Verified</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--ink-muted)]" />
          </Link>

          <Link
            href="/student/academics"
            className="flex items-center justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-primary)] transition-colors"
          >
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 text-[var(--accent-secondary)]" />
              <div>
                <p className="text-sm font-semibold">AI Study Copilot & Labs</p>
                <p className="text-xs text-[var(--ink-muted)]">Flashcards + graded proof upload</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--ink-muted)]" />
          </Link>

          <Link
            href="/student/resume"
            className="flex items-center justify-between rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent-primary)] transition-colors"
          >
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-[var(--status-verified)]" />
              <div>
                <p className="text-sm font-semibold">Tailored Dynamic Resume</p>
                <p className="text-xs text-[var(--ink-muted)]">Evidence-linked + QR PDF</p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[var(--ink-muted)]" />
          </Link>
        </div>

        {/* Two-column Operational Feed */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[var(--accent-primary)]" />
                  Upcoming Campus Events & QR Proof
                </CardTitle>
                <CardDescription>
                  Checking in via QR automatically awards verified Skill DNA evidence.
                </CardDescription>
              </div>
              <Button size="sm" variant="outline" asChild>
                <Link href="/student/campus">Manage Campus</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingEvents.map((ev) => {
                const checkedIn =
                  profile && ev.checkedInStudentIds.includes(profile.id);
                return (
                  <div
                    key={ev.id}
                    className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold">{ev.title}</p>
                      <p className="text-xs text-[var(--ink-muted)]">
                        {ev.venueName} · {formatDateTimeShort(ev.startTime)} · Awards:{" "}
                        <span className="font-medium text-[var(--ink-primary)]">
                          {ev.awardedSkillName}
                        </span>
                      </p>
                    </div>
                    {checkedIn ? (
                      <Badge variant="verified">
                        <CheckCircle2 className="h-3 w-3" /> Checked In
                      </Badge>
                    ) : (
                      <Badge variant="observed">{ev.category}</Badge>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-[var(--accent-indigo)]" />
                  Placement Drives & Helpdesk SLA
                </CardTitle>
                <CardDescription>
                  Transparent versioned eligibility & real-time campus support status.
                </CardDescription>
              </div>
              <Button size="sm" variant="outline" asChild>
                <Link href="/student/drives">Check Eligibility</Link>
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingDrives.slice(0, 3).map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3"
                >
                  <div>
                    <p className="text-sm font-semibold">
                      {d.companyName} · {d.roleTitle}
                    </p>
                    <p className="text-xs text-[var(--ink-muted)]">
                      {d.packageLpa} LPA · {d.venueName} · {d.driveDate}
                    </p>
                  </div>
                  <Badge variant="secondary">{d.status}</Badge>
                </div>
              ))}
              {myTickets.length > 0 && (
                <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3 text-xs flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-[var(--status-warning)]" />
                    Active Helpdesk Ticket: <strong>{myTickets[0].title}</strong>
                  </span>
                  <Badge variant="warning">{myTickets[0].slaHours}h SLA</Badge>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Skill DNA Snapshot */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-[var(--status-verified)]" />
                Your Evidence-Gated Skill DNA
              </CardTitle>
              <CardDescription>
                Strict invariant: skills cannot reach Verified without active, non-expired proof.
              </CardDescription>
            </div>
            <Button size="sm" asChild>
              <Link href="/student/skills">Open Skill Graph</Link>
            </Button>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {mySkills.map((sk) => (
              <div
                key={sk.id}
                className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold truncate">{sk.skillName}</span>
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
                  >
                    {sk.status}
                  </Badge>
                </div>
                <Progress value={sk.proficiency} />
                <div className="flex items-center justify-between text-[11px] text-[var(--ink-muted)]">
                  <span>{sk.domain} · {sk.proficiency}%</span>
                  <span>
                    {sk.defended ? "Code-Defended" : `${sk.evidenceIds.length} evidence`}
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
