import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";

const IndustryPlaybookSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("add_target"),
    title: z.string().min(3),
    category: z.enum(["Hiring", "Operations", "Bounties"]),
    currentValue: z.number().min(0),
    targetValue: z.number().positive(),
    unit: z.string().min(1),
    quarter: z.string().min(2).default("Q4 2026"),
  }),
  z.object({
    action: z.literal("update_target_progress"),
    targetId: z.string().min(1),
    currentValue: z.number().min(0),
  }),
  z.object({
    action: z.literal("add_tactic"),
    roleTitle: z.string().min(3),
    sourcingTactic: z.string().min(6),
    mustVerifySignals: z.array(z.string().min(2)).min(1),
    interviewStages: z.array(z.string().min(2)).min(1),
    redFlags: z.array(z.string().min(2)).min(1),
    greenFlags: z.array(z.string().min(2)).min(1),
    offerPositioning: z.string().min(4),
  }),
  z.object({
    action: z.literal("add_hirer_note"),
    studentId: z.string().min(1),
    tag: z.enum([
      "Strong Hire",
      "Follow-Up Needed",
      "Fast-Track Offer",
      "Technical Deep-Dive",
    ]),
    ratings: z.object({
      problemSolving: z.number().int().min(1).max(5),
      codeOwnership: z.number().int().min(1).max(5),
      domainFit: z.number().int().min(1).max(5),
      communication: z.number().int().min(1).max(5),
    }),
    note: z.string().min(5),
  }),
]);

export async function POST(request: Request) {
  try {
    const session = await getActiveSession();
    if (session.tenant.type !== "industry") {
      return NextResponse.json(
        { error: "Industry Playbook & Private Hirer Notes are isolated to Industry tenants." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = IndustryPlaybookSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid playbook input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const store = getStore();
    const data = parsed.data;

    if (data.action === "add_target") {
      const target = {
        id: `itgt-${Date.now()}`,
        industryTenantId: session.tenant.id,
        title: data.title,
        category: data.category,
        currentValue: data.currentValue,
        targetValue: data.targetValue,
        unit: data.unit,
        quarter: data.quarter,
        updatedAt: new Date().toISOString(),
      };
      store.industryTargets.unshift(target);

      recordAuditEvent({
        tenantId: session.tenant.id,
        actorId: session.profile.id,
        actorRole: session.profile.role,
        action: "INDUSTRY_TARGET_CREATED",
        entityType: "industry_targets",
        entityId: target.id,
        payload: { title: target.title, category: target.category },
      });

      return NextResponse.json({ ok: true, target });
    }

    if (data.action === "update_target_progress") {
      const target = store.industryTargets.find(
        (t) => t.id === data.targetId && t.industryTenantId === session.tenant.id
      );
      if (!target) {
        return NextResponse.json({ error: "Target not found in tenant" }, { status: 404 });
      }
      target.currentValue = data.currentValue;
      target.updatedAt = new Date().toISOString();

      recordAuditEvent({
        tenantId: session.tenant.id,
        actorId: session.profile.id,
        actorRole: session.profile.role,
        action: "INDUSTRY_TARGET_UPDATED",
        entityType: "industry_targets",
        entityId: target.id,
        payload: { currentValue: data.currentValue },
      });

      return NextResponse.json({ ok: true, target });
    }

    if (data.action === "add_tactic") {
      const tactic = {
        id: `tac-${Date.now()}`,
        industryTenantId: session.tenant.id,
        roleTitle: data.roleTitle,
        sourcingTactic: data.sourcingTactic,
        mustVerifySignals: data.mustVerifySignals,
        interviewStages: data.interviewStages,
        redFlags: data.redFlags,
        greenFlags: data.greenFlags,
        offerPositioning: data.offerPositioning,
        updatedAt: new Date().toISOString(),
      };
      store.hiringTactics.unshift(tactic);

      recordAuditEvent({
        tenantId: session.tenant.id,
        actorId: session.profile.id,
        actorRole: session.profile.role,
        action: "HIRING_TACTIC_CREATED",
        entityType: "hiring_tactics",
        entityId: tactic.id,
        payload: { roleTitle: tactic.roleTitle },
      });

      return NextResponse.json({ ok: true, tactic });
    }

    // add_hirer_note
    const student = store.profiles.find(
      (p) => p.id === data.studentId && p.role === "student"
    );
    if (!student) {
      return NextResponse.json({ error: "Candidate not found" }, { status: 404 });
    }

    const hirerNote = {
      id: `hn-${Date.now()}`,
      industryTenantId: session.tenant.id,
      authorId: session.profile.id,
      authorName: session.profile.fullName,
      studentId: student.id,
      studentName: student.fullName,
      tag: data.tag,
      ratings: data.ratings,
      note: data.note,
      createdAt: new Date().toISOString(),
    };
    store.hirerNotes.unshift(hirerNote);

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: "PRIVATE_HIRER_NOTE_ADDED",
      entityType: "hirer_notes",
      entityId: hirerNote.id,
      payload: { studentId: student.id, tag: data.tag },
    });

    return NextResponse.json({ ok: true, hirerNote });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
