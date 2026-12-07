import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";

const CampusPlaybookSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("update_campus_target"),
    targetId: z.string().min(1),
    targetPlacementPct: z.number().min(0).max(100),
    targetVerifiedPct: z.number().min(0).max(100),
  }),
  z.object({
    action: z.literal("add_crm_note"),
    companyName: z.string().min(2),
    contactName: z.string().min(2),
    status: z.enum(["Confirmed", "In Talks", "Follow-up Due"]),
    nextAction: z.string().min(3),
    note: z.string().min(4),
  }),
  z.object({
    action: z.literal("update_crm_status"),
    noteId: z.string().min(1),
    status: z.enum(["Confirmed", "In Talks", "Follow-up Due"]),
    note: z.string().optional(),
  }),
]);

export async function POST(request: Request) {
  try {
    const session = await getActiveSession();
    if (session.tenant.type !== "college") {
      return NextResponse.json(
        { error: "Campus Targets & Recruiter CRM are scoped to College tenants." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = CampusPlaybookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid campus CRM payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const store = getStore();
    const data = parsed.data;

    if (data.action === "update_campus_target") {
      const target = store.campusTargets.find(
        (t) => t.id === data.targetId && t.tenantId === session.tenant.id
      );
      if (!target) {
        return NextResponse.json({ error: "Campus target not found" }, { status: 404 });
      }
      target.targetPlacementPct = data.targetPlacementPct;
      target.targetVerifiedPct = data.targetVerifiedPct;
      target.updatedAt = new Date().toISOString();

      recordAuditEvent({
        tenantId: session.tenant.id,
        actorId: session.profile.id,
        actorRole: session.profile.role,
        action: "CAMPUS_PLACEMENT_TARGET_UPDATED",
        entityType: "campus_targets",
        entityId: target.id,
        payload: {
          branch: target.branch,
          targetPlacementPct: target.targetPlacementPct,
        },
      });

      return NextResponse.json({ ok: true, target });
    }

    if (data.action === "add_crm_note") {
      const crmNote = {
        id: `crm-${Date.now()}`,
        tenantId: session.tenant.id,
        companyName: data.companyName,
        contactName: data.contactName,
        status: data.status,
        lastOutreachDate: new Date().toISOString().slice(0, 10),
        nextAction: data.nextAction,
        note: data.note,
        updatedAt: new Date().toISOString(),
      };
      store.recruiterCrmNotes.unshift(crmNote);

      recordAuditEvent({
        tenantId: session.tenant.id,
        actorId: session.profile.id,
        actorRole: session.profile.role,
        action: "RECRUITER_CRM_NOTE_ADDED",
        entityType: "recruiter_crm_notes",
        entityId: crmNote.id,
        payload: { companyName: crmNote.companyName, status: crmNote.status },
      });

      return NextResponse.json({ ok: true, crmNote });
    }

    const existing = store.recruiterCrmNotes.find(
      (n) => n.id === data.noteId && n.tenantId === session.tenant.id
    );
    if (!existing) {
      return NextResponse.json({ error: "CRM note not found" }, { status: 404 });
    }
    existing.status = data.status;
    if (data.note?.trim()) {
      existing.note = data.note.trim();
    }
    existing.updatedAt = new Date().toISOString();

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: "RECRUITER_CRM_STATUS_UPDATED",
      entityType: "recruiter_crm_notes",
      entityId: existing.id,
      payload: { status: existing.status },
    });

    return NextResponse.json({ ok: true, crmNote: existing });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
