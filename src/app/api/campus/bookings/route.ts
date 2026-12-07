import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import {
  buildUnifiedCalendar,
  detectScheduleConflicts,
  suggestConflictFreeSlots,
} from "@/lib/engines/scheduler";

const BookingSchema = z.object({
  resourceId: z.string().min(1),
  title: z.string().min(3),
  purpose: z.enum(["Campus Event", "Placement Drive", "Lab Session", "Study Group"]),
  startTime: z.string().min(10),
  endTime: z.string().min(10),
});

export async function POST(request: Request) {
  try {
    const session = await getActiveSession();
    const body = await request.json();
    const parsed = BookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid booking input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const store = getStore();
    const resource = store.campusResources.find(
      (r) => r.id === parsed.data.resourceId && r.tenantId === session.tenant.id
    );
    if (!resource) {
      return NextResponse.json({ error: "Campus resource not found" }, { status: 404 });
    }

    const calendar = buildUnifiedCalendar({
      drives: store.drives.filter((d) => d.collegeTenantId === session.tenant.id),
      events: store.campusEvents.filter((e) => e.tenantId === session.tenant.id),
      bookings: store.resourceBookings.filter((b) => b.tenantId === session.tenant.id),
    });

    const conflicts = detectScheduleConflicts(
      {
        resourceId: resource.id,
        startTime: parsed.data.startTime,
        endTime: parsed.data.endTime,
      },
      calendar
    );

    if (conflicts.length > 0) {
      const suggestions = suggestConflictFreeSlots(
        store.campusResources.filter((r) => r.tenantId === session.tenant.id),
        calendar,
        parsed.data.startTime,
        2
      );
      return NextResponse.json(
        {
          error: `Schedule clash detected with '${conflicts[0].withTitle}' (${conflicts[0].withKind}).`,
          conflicts,
          suggestions,
        },
        { status: 409 }
      );
    }

    const booking = {
      id: `bk-${Date.now()}`,
      tenantId: session.tenant.id,
      resourceId: resource.id,
      resourceName: resource.name,
      title: parsed.data.title,
      bookedById: session.profile.id,
      bookedByName: session.profile.fullName,
      purpose: parsed.data.purpose,
      startTime: parsed.data.startTime,
      endTime: parsed.data.endTime,
      status: "confirmed" as const,
    };
    store.resourceBookings.push(booking);

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: "CAMPUS_RESOURCE_BOOKED",
      entityType: "resource_bookings",
      entityId: booking.id,
      payload: { resource: resource.name, startTime: booking.startTime },
    });

    return NextResponse.json({ ok: true, booking });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Booking failed" },
      { status: 400 }
    );
  }
}
