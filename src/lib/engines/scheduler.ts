import type {
  CampusEvent,
  CampusResource,
  PlacementDrive,
  ResourceBooking,
} from "./types";

export interface UnifiedCalendarSlot {
  id: string;
  kind: "drive" | "event" | "booking";
  title: string;
  resourceId: string;
  resourceName: string;
  startTime: string;
  endTime: string;
}

export interface ScheduleConflict {
  withSlotId: string;
  withTitle: string;
  withKind: UnifiedCalendarSlot["kind"];
  resourceName: string;
  startTime: string;
  endTime: string;
}

export function buildUnifiedCalendar(input: {
  drives: PlacementDrive[];
  events: CampusEvent[];
  bookings: ResourceBooking[];
}): UnifiedCalendarSlot[] {
  const slots: UnifiedCalendarSlot[] = [
    ...input.drives.map((d) => ({
      id: d.id,
      kind: "drive" as const,
      title: `${d.companyName} — ${d.roleTitle}`,
      resourceId: d.venueId,
      resourceName: d.venueName,
      startTime: d.startTime,
      endTime: d.endTime,
    })),
    ...input.events.map((e) => ({
      id: e.id,
      kind: "event" as const,
      title: e.title,
      resourceId: e.venueId,
      resourceName: e.venueName,
      startTime: e.startTime,
      endTime: e.endTime,
    })),
    ...input.bookings
      .filter((b) => b.status === "confirmed")
      .map((b) => ({
        id: b.id,
        kind: "booking" as const,
        title: b.title,
        resourceId: b.resourceId,
        resourceName: b.resourceName,
        startTime: b.startTime,
        endTime: b.endTime,
      })),
  ];

  return slots.sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );
}

export function intervalsOverlap(
  aStartIso: string,
  aEndIso: string,
  bStartIso: string,
  bEndIso: string
): boolean {
  const aStart = new Date(aStartIso).getTime();
  const aEnd = new Date(aEndIso).getTime();
  const bStart = new Date(bStartIso).getTime();
  const bEnd = new Date(bEndIso).getTime();
  if (aEnd <= aStart || bEnd <= bStart) return false;
  return aStart < bEnd && bStart < aEnd;
}

export function detectScheduleConflicts(
  candidate: {
    resourceId: string;
    startTime: string;
    endTime: string;
    ignoreId?: string;
  },
  existingSlots: UnifiedCalendarSlot[]
): ScheduleConflict[] {
  const s = new Date(candidate.startTime).getTime();
  const e = new Date(candidate.endTime).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e <= s) {
    throw new Error("Invalid time range: endTime must be strictly after startTime.");
  }

  return existingSlots
    .filter(
      (slot) =>
        slot.resourceId === candidate.resourceId &&
        slot.id !== candidate.ignoreId &&
        intervalsOverlap(
          candidate.startTime,
          candidate.endTime,
          slot.startTime,
          slot.endTime
        )
    )
    .map((slot) => ({
      withSlotId: slot.id,
      withTitle: slot.title,
      withKind: slot.kind,
      resourceName: slot.resourceName,
      startTime: slot.startTime,
      endTime: slot.endTime,
    }));
}

export function suggestConflictFreeSlots(
  resources: CampusResource[],
  existingSlots: UnifiedCalendarSlot[],
  desiredStartIso: string,
  durationHours: number = 2
): Array<{ resourceId: string; resourceName: string; startTime: string; endTime: string }> {
  const baseStart = new Date(desiredStartIso).getTime();
  const durMs = durationHours * 60 * 60 * 1000;
  const suggestions: Array<{
    resourceId: string;
    resourceName: string;
    startTime: string;
    endTime: string;
  }> = [];

  for (const res of resources) {
    for (let offsetHours = 0; offsetHours <= 48; offsetHours += 2) {
      const start = new Date(baseStart + offsetHours * 60 * 60 * 1000).toISOString();
      const end = new Date(baseStart + offsetHours * 60 * 60 * 1000 + durMs).toISOString();
      const conflicts = detectScheduleConflicts(
        { resourceId: res.id, startTime: start, endTime: end },
        existingSlots
      );
      if (conflicts.length === 0) {
        suggestions.push({
          resourceId: res.id,
          resourceName: res.name,
          startTime: start,
          endTime: end,
        });
        break;
      }
    }
  }

  return suggestions;
}
