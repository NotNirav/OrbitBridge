import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { ROADMAP_CATALOG } from "@/lib/engines/roadmaps";

const RoadmapActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("select_track"),
    trackId: z.string().min(1),
  }),
  z.object({
    action: z.literal("update_node"),
    trackId: z.string().min(1),
    nodeId: z.string().min(1),
    status: z.enum(["not_started", "in_progress", "completed"]),
    note: z.string().max(1000).optional(),
  }),
]);

export async function POST(request: Request) {
  try {
    const session = await getActiveSession();
    const body = await request.json();
    const parsed = RoadmapActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid roadmap update", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const track = ROADMAP_CATALOG.find((t) => t.id === parsed.data.trackId);
    if (!track) {
      return NextResponse.json({ error: "Unknown roadmap track" }, { status: 404 });
    }

    const store = getStore();
    let progress = store.roadmapProgress.find(
      (r) => r.studentId === session.profile.id
    );
    if (!progress) {
      progress = {
        studentId: session.profile.id,
        activeTrackId: track.id,
        streakDays: 1,
        nodeStatuses: {},
        nodeNotes: {},
        updatedAt: new Date().toISOString(),
      };
      store.roadmapProgress.push(progress);
    }

    if (parsed.data.action === "select_track") {
      progress.activeTrackId = track.id;
      progress.updatedAt = new Date().toISOString();

      recordAuditEvent({
        tenantId: session.tenant.id,
        actorId: session.profile.id,
        actorRole: session.profile.role,
        action: "ROADMAP_TRACK_SELECTED",
        entityType: "student_roadmap_progress",
        entityId: track.id,
        payload: { trackTitle: track.title },
      });

      return NextResponse.json({ ok: true, progress });
    }

    const { nodeId, status, note } = parsed.data;
    const nodeExists = track.nodes.some((n) => n.id === nodeId);
    if (!nodeExists) {
      return NextResponse.json({ error: "Unknown roadmap node" }, { status: 404 });
    }

    const prevStatus = progress.nodeStatuses[nodeId];
    progress.activeTrackId = track.id;
    progress.nodeStatuses[nodeId] = status;
    if (note !== undefined) {
      progress.nodeNotes[nodeId] = note.trim();
    }
    if (status === "completed" && prevStatus !== "completed") {
      progress.streakDays += 1;
    }
    progress.updatedAt = new Date().toISOString();

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: "ROADMAP_PROGRESS_UPDATED",
      entityType: "student_roadmap_progress",
      entityId: `${track.id}:${nodeId}`,
      payload: { status, hasNote: Boolean(note?.trim()) },
    });

    return NextResponse.json({ ok: true, progress });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
