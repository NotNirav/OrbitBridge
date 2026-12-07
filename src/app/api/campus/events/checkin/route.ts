import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { transitionSkillStatus } from "@/lib/engines/skill-graph";

const CheckinSchema = z.object({
  eventId: z.string().min(1),
  qrToken: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await getActiveSession();
    const body = await request.json();
    const parsed = CheckinSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid check-in request" }, { status: 400 });
    }

    const store = getStore();
    const event = store.campusEvents.find(
      (e) => e.id === parsed.data.eventId && e.tenantId === session.tenant.id
    );
    if (!event) {
      return NextResponse.json({ error: "Event not found in tenant" }, { status: 404 });
    }

    if (parsed.data.qrToken && parsed.data.qrToken !== event.qrCodeToken) {
      return NextResponse.json({ error: "Invalid QR check-in token" }, { status: 400 });
    }

    if (!event.rsvpStudentIds.includes(session.profile.id)) {
      event.rsvpStudentIds.push(session.profile.id);
    }
    if (!event.checkedInStudentIds.includes(session.profile.id)) {
      event.checkedInStudentIds.push(session.profile.id);
    }

    // Auto-create Verified Campus Event Evidence -> updates Skill DNA
    const evId = `ev-evt-${event.id}-${session.profile.id}`;
    if (!store.skillEvidence.some((e) => e.id === evId)) {
      store.skillEvidence.push({
        id: evId,
        tenantId: session.tenant.id,
        studentId: session.profile.id,
        skillId: event.awardedSkillId,
        sourceType: "campus_event",
        title: `QR Attendance Verified: ${event.title}`,
        description: `Attended ${event.category} at ${event.venueName} (QR token ${event.qrCodeToken}).`,
        proofUrl: `https://orbitbridge.app/events/${event.id}`,
        artifactHash: crypto
          .createHash("sha256")
          .update(`${evId}:${event.qrCodeToken}`)
          .digest("hex")
          .slice(0, 24),
        state: "verified",
        verifiedBy: "Campus QR Attendance Gate",
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 365 * 86400_000).toISOString(),
      });
    }

    const tax = store.skillTaxonomy.find((t) => t.id === event.awardedSkillId);
    if (tax) {
      const allEv = store.skillEvidence.filter(
        (e) => e.studentId === session.profile.id && e.skillId === tax.id
      );
      const idx = store.studentSkills.findIndex(
        (s) => s.studentId === session.profile.id && s.skillId === tax.id
      );
      if (idx >= 0) {
        store.studentSkills[idx] = transitionSkillStatus(
          store.studentSkills[idx],
          "verified",
          allEv
        );
      } else {
        store.studentSkills.push(
          transitionSkillStatus(
            {
              id: `ss-${session.profile.id}-${tax.id}-${Date.now()}`,
              tenantId: session.tenant.id,
              studentId: session.profile.id,
              skillId: tax.id,
              skillName: tax.name,
              domain: tax.domain,
              status: "claimed",
              proficiency: 78,
              defended: false,
              evidenceIds: [],
            },
            "verified",
            allEv
          )
        );
      }
    }

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: "EVENT_QR_CHECKIN_SKILL_AWARDED",
      entityType: "campus_events",
      entityId: event.id,
      payload: { awardedSkillId: event.awardedSkillId, evidenceId: evId },
    });

    return NextResponse.json({
      ok: true,
      event,
      awardedSkillName: event.awardedSkillName,
      evidenceId: evId,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Check-in failed" },
      { status: 500 }
    );
  }
}
