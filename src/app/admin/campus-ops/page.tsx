"use client";

import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { CalendarDays, CheckCircle2, Mail, MessageSquareWarning, XCircle } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { buildUnifiedCalendar } from "@/lib/engines/scheduler";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTimeShort } from "@/lib/utils";

export default function AdminCampusOpsPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;

  const calendarSlots = useMemo(() => {
    if (!ws) return [];
    return buildUnifiedCalendar({
      drives: ws.drives,
      events: ws.campusEvents,
      bookings: ws.resourceBookings,
    });
  }, [ws]);

  // Bulk Recruiter Outreach
  const [outCompany, setOutCompany] = useState("FinGrid Analytics");
  const [outEmail, setOutEmail] = useState("hiring@fingrid.in");
  const [outSubject, setOutSubject] = useState("Apex Institute: Verified Risk & Data Engineers Available");
  const [outBody, setOutBody] = useState(
    "Sharing Code-Defended & Micro-Bounty verified student dossiers for your upcoming Dec 20 campus drive."
  );

  // Appeal Review Notes
  const [appealNotes, setAppealNotes] = useState<Record<string, string>>({});

  async function updateTicketStatus(ticketId: string, status: "open" | "in_progress" | "resolved") {
    const res = await fetch("/api/campus/helpdesk", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketId, status }),
    });
    if (res.ok) {
      await refresh();
      notify(`Ticket marked as ${status}`, "success");
    }
  }

  async function sendOutreach(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/outreach", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: `Campaign: ${outCompany}`,
        recipientCompany: outCompany,
        recipientEmail: outEmail,
        subject: outSubject,
        body: outBody,
      }),
    });
    if (res.ok) {
      await refresh();
      notify("Recruiter outreach campaign dispatched & tracked!", "success");
    }
  }

  async function decideAppeal(appealId: string, status: "approved" | "rejected") {
    const note = appealNotes[appealId]?.trim() || `Reviewed by T&P Officer (${status}).`;
    const res = await fetch("/api/drives/appeals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ appealId, status, reviewerNote: note }),
    });
    if (res.ok) {
      await refresh();
      notify(`Appeal ${status} and logged to audit chain.`, "success");
    }
  }

  return (
    <AppShell
      suite="admin"
      title="Unified Campus Operations, Master Calendar & Appeals"
      subtitle="Clash-free calendar across Drives, Events & Room Bookings + Helpdesk SLA + Recruiter Outreach + Eligibility Appeals."
    >
      <div className="space-y-6">
        {/* Clash-Free Master Calendar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-[var(--accent-primary)]" />
              Unified Clash-Free Master Calendar ({calendarSlots.length} Scheduled Slots)
            </CardTitle>
            <CardDescription>
              Single conflict-checked schedule unifying Recruiter Drives, Campus Hackathons/Workshops, and Room Bookings.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {calendarSlots.map((slot) => (
              <div
                key={slot.id}
                className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3.5 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <Badge
                    variant={
                      slot.kind === "drive"
                        ? "indigo"
                        : slot.kind === "event"
                          ? "verified"
                          : "observed"
                    }
                  >
                    {slot.kind.toUpperCase()}
                  </Badge>
                  <span className="text-[11px] text-[var(--ink-muted)]">
                    {formatDateTimeShort(slot.startTime)}
                  </span>
                </div>
                <p className="text-sm font-semibold">{slot.title}</p>
                <p className="text-xs text-[var(--ink-muted)]">{slot.resourceName}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Eligibility Appeals Queue */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquareWarning className="h-4 w-4 text-[var(--status-warning)]" />
                Eligibility Appeals Queue
              </CardTitle>
              <CardDescription>
                Review student appeals against versioned rules with auditable reviewer notes.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {(ws?.appeals ?? []).map((a) => (
                <div
                  key={a.id}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">
                      {a.studentName} · {a.driveTitle}
                    </span>
                    <Badge
                      variant={
                        a.status === "approved"
                          ? "verified"
                          : a.status === "rejected"
                            ? "danger"
                            : "warning"
                      }
                    >
                      {a.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--ink-secondary)]">{a.reason}</p>
                  {a.status === "pending" && (
                    <div className="space-y-2 pt-1">
                      <Input
                        value={appealNotes[a.id] ?? ""}
                        onChange={(e) =>
                          setAppealNotes((prev) => ({ ...prev, [a.id]: e.target.value }))
                        }
                        placeholder="Reviewer justification note..."
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="verified"
                          onClick={() => decideAppeal(a.id, "approved")}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve & Shortlist
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => decideAppeal(a.id, "rejected")}
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Helpdesk Queue */}
          <Card>
            <CardHeader>
              <CardTitle>Campus AI Helpdesk Queue</CardTitle>
              <CardDescription>AI-triaged tickets with live SLA resolution controls.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {(ws?.helpdeskTickets ?? []).map((t) => (
                <div
                  key={t.id}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{t.title}</span>
                    <Badge variant={t.status === "resolved" ? "verified" : "warning"}>
                      {t.status} · {t.slaHours}h SLA
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--ink-muted)]">{t.aiTriageSummary}</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateTicketStatus(t.id, "in_progress")}
                    >
                      In Progress
                    </Button>
                    <Button
                      size="sm"
                      variant="verified"
                      onClick={() => updateTicketStatus(t.id, "resolved")}
                    >
                      Resolve Ticket
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Bulk Recruiter Outreach */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[var(--accent-indigo)]" />
                Recruiter Outreach & Reply Tracker
              </CardTitle>
              <CardDescription>
                Uses Resend API if configured, or deterministic delivery & reply tracking.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={sendOutreach} className="space-y-2.5">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Input
                    value={outCompany}
                    onChange={(e) => setOutCompany(e.target.value)}
                    placeholder="Company Name"
                    required
                  />
                  <Input
                    type="email"
                    value={outEmail}
                    onChange={(e) => setOutEmail(e.target.value)}
                    placeholder="Recruiter Email"
                    required
                  />
                </div>
                <Input
                  value={outSubject}
                  onChange={(e) => setOutSubject(e.target.value)}
                  required
                />
                <Textarea
                  value={outBody}
                  onChange={(e) => setOutBody(e.target.value)}
                  className="min-h-[68px]"
                  required
                />
                <Button type="submit">Dispatch Campaign</Button>
              </form>

              <div className="space-y-2">
                {(ws?.outreachCampaigns ?? []).map((c) => (
                  <div
                    key={c.id}
                    className="rounded border border-[var(--border-subtle)] p-2.5 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>{c.recipientCompany} ({c.recipientEmail})</span>
                      <Badge variant="verified">{c.status}</Badge>
                    </div>
                    {c.replySnippet && (
                      <p className="text-[var(--ink-muted)]">{c.replySnippet}</p>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Event QR Check-in Generator */}
          <Card>
            <CardHeader>
              <CardTitle>Event QR Attendance Tokens</CardTitle>
              <CardDescription>
                Display at auditorium/lab gates so student check-ins auto-verify Skill DNA.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {(ws?.campusEvents ?? []).map((ev) => (
                <div
                  key={ev.id}
                  className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3 flex flex-col items-center text-center space-y-2"
                >
                  <QRCodeSVG value={ev.qrCodeToken} size={96} />
                  <p className="text-xs font-semibold">{ev.title}</p>
                  <Badge variant="observed">{ev.qrCodeToken}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
