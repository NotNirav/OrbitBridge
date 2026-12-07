import { describe, it, expect } from "vitest";
import {
  buildNaacNirfWorkbookBuffer,
  computeNaacNirfMetrics,
} from "@/lib/engines/accreditation-export";
import { createInitialSeedState } from "@/lib/data/seed-data";

describe("NAAC / NIRF Accreditation Exporter", () => {
  it("computes institutional branch summaries and generates a valid .xlsx workbook buffer", () => {
    const seed = createInitialSeedState();
    const apex = seed.tenants.find((t) => t.id === "tenant-apex")!;
    const apexStudents = seed.profiles.filter((p) => p.tenantId === "tenant-apex");
    const apexSkills = seed.studentSkills.filter((s) => s.tenantId === "tenant-apex");
    const apexDrives = seed.drives.filter((d) => d.collegeTenantId === "tenant-apex");
    const apexApps = seed.driveApplications.filter((a) => a.tenantId === "tenant-apex");

    const report = computeNaacNirfMetrics({
      tenant: apex,
      students: apexStudents,
      studentSkills: apexSkills,
      drives: apexDrives,
      applications: apexApps,
    });

    expect(report.totalStudents).toBeGreaterThan(20);
    expect(report.branchSummaries.length).toBeGreaterThanOrEqual(4);

    const buf = buildNaacNirfWorkbookBuffer(report, apexStudents, apexSkills);
    expect(buf.byteLength).toBeGreaterThan(1000);
    // XLSX is a ZIP archive starting with 'PK' (0x50, 0x4B)
    expect(buf[0]).toBe(0x50);
    expect(buf[1]).toBe(0x4b);
  });
});
