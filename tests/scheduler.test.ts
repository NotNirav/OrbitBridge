import { describe, it, expect } from "vitest";
import {
  buildUnifiedCalendar,
  detectScheduleConflicts,
  suggestConflictFreeSlots,
} from "@/lib/engines/scheduler";
import { createInitialSeedState } from "@/lib/data/seed-data";

describe("Unified Clash-Free Campus & Drive Scheduler", () => {
  it("detects overlap between a new room booking and an existing placement drive", () => {
    const seed = createInitialSeedState();
    const calendar = buildUnifiedCalendar({
      drives: seed.drives.filter((d) => d.collegeTenantId === "tenant-apex"),
      events: seed.campusEvents.filter((e) => e.tenantId === "tenant-apex"),
      bookings: seed.resourceBookings.filter((b) => b.tenantId === "tenant-apex"),
    });

    // Ramanujan Main Auditorium is booked on 2026-12-16 09:30 - 16:30 by Nexus drive
    const conflicts = detectScheduleConflicts(
      {
        resourceId: "res-aud",
        startTime: "2026-12-16T11:00:00.000Z",
        endTime: "2026-12-16T13:00:00.000Z",
      },
      calendar
    );

    expect(conflicts.length).toBeGreaterThan(0);
    expect(conflicts[0].withKind).toBe("drive");
  });

  it("suggests conflict-free alternative slots", () => {
    const seed = createInitialSeedState();
    const apexResources = seed.campusResources.filter((r) => r.tenantId === "tenant-apex");
    const calendar = buildUnifiedCalendar({
      drives: seed.drives.filter((d) => d.collegeTenantId === "tenant-apex"),
      events: seed.campusEvents.filter((e) => e.tenantId === "tenant-apex"),
      bookings: seed.resourceBookings.filter((b) => b.tenantId === "tenant-apex"),
    });

    const suggestions = suggestConflictFreeSlots(
      apexResources,
      calendar,
      "2026-12-16T11:00:00.000Z",
      2
    );

    expect(suggestions.length).toBeGreaterThan(0);
    suggestions.forEach((slot) => {
      const check = detectScheduleConflicts(slot, calendar);
      expect(check).toHaveLength(0);
    });
  });
});
