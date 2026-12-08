import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { parseJsonBody } from "@/lib/http/parse-json";

const RsvpSchema = z.object({
  eventId: z.string().min(1),
});

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = RsvpSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid eventId" }, { status: 400 });
  }

  const store = getStore();
  const event = store.campusEvents.find(
    (e) => e.id === parsed.data.eventId && e.tenantId === session.tenant.id
  );
  if (!event) {
    return NextResponse.json({ error: "Event not found in tenant" }, { status: 404 });
  }

  if (!event.rsvpStudentIds.includes(session.profile.id)) {
    event.rsvpStudentIds.push(session.profile.id);
  }

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "CAMPUS_EVENT_RSVP",
    entityType: "campus_events",
    entityId: event.id,
    payload: { eventTitle: event.title },
  });

  return NextResponse.json({ ok: true, event });
}
