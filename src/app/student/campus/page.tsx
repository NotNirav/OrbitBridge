"use client";

import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  CalendarDays,
  CheckCircle2,
  DoorOpen,
  LifeBuoy,
  QrCode,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAppWorkspace } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { formatDateTimeShort } from "@/lib/utils";

export default function StudentCampusPage() {
  const { data, refresh, notify } = useAppWorkspace();
  const ws = data?.workspace;
  const profile = data?.session.profile;

  const [resourceId, setResourceId] = useState(ws?.campusResources[0]?.id ?? "res-gpu");
  const [bookingTitle, setBookingTitle] = useState("Cloud Systems Capstone Sprint");
  const [bookingStart, setBookingStart] = useState("2026-12-17T10:00");
  const [bookingEnd, setBookingEnd] = useState("2026-12-17T12:00");
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<any[]>([]);

  const [ticketTitle, setTicketTitle] = useState("");
  const [ticketDesc, setTicketDesc] = useState("");

  async function handleRsvp(eventId: string) {
    const res = await fetch("/api/campus/events/rsvp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId }),
    });
    if (res.ok) {
      await refresh();
      notify("RSVP confirmed!", "success");
    }
  }

  async function handleQrCheckin(eventId: string, qrToken: string) {
    const res = await fetch("/api/campus/events/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ eventId, qrToken }),
    });
    const json = await res.json();
    if (res.ok) {
      await refresh();
      notify(
        `QR Check-in verified! Awarded verified proof for ${json.awardedSkillName}.`,
        "success"
      );
    } else {
      notify(json.error ?? "Check-in failed", "error");
    }
  }

  async function handleBookRoom(e: React.FormEvent) {
    e.preventDefault();
    setBookingError(null);
    setSuggestions([]);
    const res = await fetch("/api/campus/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        resourceId,
        title: bookingTitle,
        purpose: "Study Group",
        startTime: new Date(bookingStart).toISOString(),
        endTime: new Date(bookingEnd).toISOString(),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setBookingError(json.error ?? "Schedule clash detected");
      setSuggestions(json.suggestions ?? []);
      return;
    }
    await refresh();
    notify("Room booked cleanly with zero schedule clashes!", "success");
  }

  async function handleCreateTicket(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/campus/helpdesk", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: ticketTitle, description: ticketDesc }),
    });
    const json = await res.json();
    if (res.ok) {
      setTicketTitle("");
      setTicketDesc("");
      await refresh();
      notify(
        `Ticket triaged -> ${json.ticket.category} (${json.ticket.priority}, ${json.ticket.slaHours}h SLA)`,
        "success"
      );
    }
  }

  return (
    <AppShell
      suite="student"
      title="Campus Events, Smart Room Booking & AI Helpdesk"
      subtitle="Daily campus life integrated with Skill DNA: QR event attendance awards proof; room bookings share the clash-free Placement Drive calendar."
    >
      <div className="space-y-6">
        {/* Events + QR Attendance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-[var(--accent-primary)]" />
              Hackathons, Workshops & QR Skill Check-In
            </CardTitle>
            <CardDescription>
              RSVP and scan/simulate QR check-in to automatically link verified event evidence to your Skill DNA.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {(ws?.campusEvents ?? []).map((ev) => {
              const rsvped = profile && ev.rsvpStudentIds.includes(profile.id);
              const checkedIn =
                profile && ev.checkedInStudentIds.includes(profile.id);
              return (
                <div
                  key={ev.id}
                  className="flex flex-col justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-subtle)] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <Badge variant="observed">{ev.category}</Badge>
                      <h4 className="text-sm font-semibold">{ev.title}</h4>
                      <p className="text-xs text-[var(--ink-muted)]">
                        {ev.venueName} · {formatDateTimeShort(ev.startTime)}
                      </p>
                      <p className="text-xs text-[var(--status-verified)] font-medium">
                        Auto-Awards: {ev.awardedSkillName}
                      </p>
                    </div>
                    <div className="rounded-md border border-[var(--border-subtle)] bg-white p-1.5 shrink-0">
                      <QRCodeSVG value={ev.qrCodeToken} size={64} />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    {!rsvped && (
                      <Button size="sm" variant="outline" onClick={() => handleRsvp(ev.id)}>
                        RSVP Spot
                      </Button>
                    )}
                    {checkedIn ? (
                      <Badge variant="verified">
                        <CheckCircle2 className="h-3 w-3" /> Checked In · Skill Awarded
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        variant="verified"
                        onClick={() => handleQrCheckin(ev.id, ev.qrCodeToken)}
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        Simulate QR Check-In
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Smart Room Booking */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DoorOpen className="h-4 w-4 text-[var(--accent-indigo)]" />
                Clash-Free Room & Lab Booking
              </CardTitle>
              <CardDescription>
                Try booking Ramanujan Auditorium during the Dec 16 Nexus Drive (09:30–16:30 UTC) to see clash detection & smart alternatives.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleBookRoom} className="space-y-3">
                <Select value={resourceId} onChange={(e) => setResourceId(e.target.value)}>
                  {(ws?.campusResources ?? []).map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.kind} · Cap {r.capacity})
                    </option>
                  ))}
                </Select>
                <Input
                  value={bookingTitle}
                  onChange={(e) => setBookingTitle(e.target.value)}
                  placeholder="Session title"
                  required
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    type="datetime-local"
                    value={bookingStart}
                    onChange={(e) => setBookingStart(e.target.value)}
                    required
                  />
                  <Input
                    type="datetime-local"
                    value={bookingEnd}
                    onChange={(e) => setBookingEnd(e.target.value)}
                    required
                  />
                </div>
                {bookingError && (
                  <div className="rounded-[var(--radius-md)] border border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] p-3 text-xs text-[var(--status-danger)] space-y-2">
                    <p className="font-semibold">{bookingError}</p>
                    {suggestions.length > 0 && (
                      <div className="space-y-1 text-[var(--ink-primary)]">
                        <p className="font-medium">Conflict-Free Alternatives:</p>
                        {suggestions.slice(0, 2).map((s, idx) => (
                          <p key={idx}>
                            • {s.resourceName}: {formatDateTimeShort(s.startTime)}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                <Button type="submit">Book Resource</Button>
              </form>

              <div className="space-y-1.5 pt-2">
                <p className="text-xs font-semibold text-[var(--ink-muted)] uppercase">
                  Confirmed Bookings
                </p>
                {(ws?.resourceBookings ?? []).map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between text-xs rounded border border-[var(--border-subtle)] px-3 py-2"
                  >
                    <span>
                      <strong>{b.title}</strong> · {b.resourceName}
                    </span>
                    <span className="text-[var(--ink-muted)]">
                      {formatDateTimeShort(b.startTime)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Helpdesk */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <LifeBuoy className="h-4 w-4 text-[var(--accent-secondary)]" />
                Campus AI Helpdesk
              </CardTitle>
              <CardDescription>
                Auto-categorizes IT, Hostel, Lab License, and Placement tickets with SLA routing.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleCreateTicket} className="space-y-3">
                <Input
                  value={ticketTitle}
                  onChange={(e) => setTicketTitle(e.target.value)}
                  placeholder="Issue summary (e.g. Urgent GPU Lab CUDA driver error)"
                  required
                />
                <Textarea
                  value={ticketDesc}
                  onChange={(e) => setTicketDesc(e.target.value)}
                  placeholder="Describe impact and room/system..."
                  className="min-h-[72px]"
                  required
                />
                <Button type="submit" variant="secondary">
                  Submit & Auto-Triage Ticket
                </Button>
              </form>

              <div className="space-y-2">
                {(ws?.helpdeskTickets ?? []).map((t) => (
                  <div
                    key={t.id}
                    className="rounded-[var(--radius-md)] border border-[var(--border-subtle)] p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">{t.title}</span>
                      <Badge
                        variant={
                          t.priority === "urgent"
                            ? "danger"
                            : t.priority === "high"
                              ? "warning"
                              : "observed"
                        }
                      >
                        {t.category} · {t.slaHours}h SLA
                      </Badge>
                    </div>
                    <p className="text-[11px] text-[var(--ink-muted)]">{t.aiTriageSummary}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
