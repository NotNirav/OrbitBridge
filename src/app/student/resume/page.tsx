"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Printer, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

export default function DynamicResumePage() {
  const { data } = useAppWorkspace();
  const profile = data?.session.profile;
  const tenant = data?.session.tenant;
  const ws = data?.workspace;

  const [targetRole, setTargetRole] = useState(
    profile?.targetRole ?? "Full-Stack Cloud Engineer"
  );

  const verifiedSkills =
    ws?.studentSkills.filter(
      (s) => s.studentId === profile?.id && s.status === "verified"
    ) ?? [];
  const evidences =
    ws?.skillEvidence.filter(
      (e) => e.studentId === profile?.id && e.state === "verified"
    ) ?? [];
  const labs =
    ws?.academicSubmissions.filter((a) => a.studentId === profile?.id) ?? [];

  const passportUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/passport/${profile?.handle ?? "aarav-sharma"}`
      : `https://orbitbridge.app/passport/${profile?.handle ?? "aarav-sharma"}`;

  return (
    <AppShell
      suite="student"
      title="1-Click Dynamic Tailored Resume"
      subtitle="Zero static PDF uploads—tailored live from your Evidence-Gated Skill DNA with embedded cryptographic QR Passport."
    >
      <div className="space-y-4">
        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[var(--ink-secondary)]">
              Tailor Resume For:
            </span>
            <div className="w-64">
              <Select value={targetRole} onChange={(e) => setTargetRole(e.target.value)}>
                <option value="Full-Stack Cloud Engineer">Full-Stack Cloud Engineer</option>
                <option value="Robotics & Mechatronics Engineer">Robotics & Mechatronics Engineer</option>
                <option value="Data & Risk Systems Analyst">Data & Risk Systems Analyst</option>
                <option value="Backend & Security Engineer">Backend & Security Engineer</option>
              </Select>
            </div>
          </div>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print / Save Verified PDF
          </Button>
        </div>

        {/* Printable Resume Sheet */}
        <article className="print-sheet mx-auto max-w-4xl rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-white p-8 shadow-[var(--shadow-sm)] text-slate-900 space-y-6">
          <header className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold">{profile?.fullName ?? "Aarav Sharma"}</h2>
              <p className="text-sm font-semibold text-blue-700">{targetRole}</p>
              <p className="text-xs text-slate-600">
                {tenant?.name} · {profile?.branch ?? "CSE"} · Batch {profile?.batchYear ?? 2027} · CGPA{" "}
                {profile?.cgpa?.toFixed(2) ?? "8.74"}
              </p>
              <p className="text-xs text-slate-500">
                {profile?.email}
                {profile?.githubUsername ? ` · github.com/${profile.githubUsername}` : ""}
              </p>
            </div>
            <div className="text-center space-y-1 shrink-0">
              <div className="rounded-lg border border-slate-200 p-1.5 inline-block">
                <QRCodeSVG value={passportUrl} size={78} />
              </div>
              <p className="text-[10px] font-mono text-slate-500">Scan Verified Passport</p>
            </div>
          </header>

          <section className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Cryptographically Verified Skills ({verifiedSkills.length})
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {verifiedSkills.map((sk) => (
                <div
                  key={sk.id}
                  className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-xs"
                >
                  <span className="font-semibold">{sk.skillName}</span>
                  <Badge variant="verified">
                    {sk.proficiency}% {sk.defended ? "· Code-Defended" : "· Verified"}
                  </Badge>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Auditable Proof & Industry Projects
            </h3>
            <div className="space-y-2">
              {evidences.map((ev) => (
                <div key={ev.id} className="text-xs border-l-2 border-blue-600 pl-3 py-0.5">
                  <p className="font-semibold text-slate-900">
                    {ev.title}{" "}
                    <span className="font-normal text-slate-500">({ev.sourceType})</span>
                  </p>
                  <p className="text-slate-600">{ev.description}</p>
                  <p className="text-[11px] font-mono text-slate-400">
                    Artifact #{ev.artifactHash} · Verified by {ev.verifiedBy ?? "OrbitBridge"}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {labs.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Graded Academic Coursework
              </h3>
              {labs.map((lab) => (
                <div key={lab.id} className="text-xs flex items-center justify-between">
                  <span>
                    <strong>{lab.courseCode}</strong> — {lab.title}
                  </span>
                  <span className="font-semibold text-emerald-700">Grade {lab.grade}</span>
                </div>
              ))}
            </section>
          )}
        </article>
      </div>
    </AppShell>
  );
}
