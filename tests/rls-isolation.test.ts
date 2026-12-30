import { describe, it, expect } from "vitest";
import { verifyTenantRlsIsolation } from "@/lib/engines/rls-simulator";
import { createInitialSeedState } from "@/lib/data/seed-data";
import { getTenantScopedWorkspace } from "@/lib/data/store";

describe("Multi-Tenant RLS Isolation", () => {
  it("enforces zero cross-tenant leakage between Apex Institute and Horizon University", () => {
    const seed = createInitialSeedState();
    const audit = verifyTenantRlsIsolation({
      tenantAId: "tenant-apex",
      tenantBId: "tenant-horizon",
      allProfiles: seed.profiles,
      allStudentSkills: seed.studentSkills,
    });

    expect(audit.passed).toBe(true);
    expect(audit.crossTenantLeakCount).toBe(0);

    const apexWs = getTenantScopedWorkspace("tenant-apex", "adm-kavita");
    const horizonWs = getTenantScopedWorkspace("tenant-horizon", "adm-vikram");

    expect(apexWs.students.every((s) => s.tenantId === "tenant-apex")).toBe(true);
    expect(horizonWs.students.every((s) => s.tenantId === "tenant-horizon")).toBe(true);
  });

  it("strictly isolates private Industry HirerNotes, Targets & Tactics per industry tenant", () => {
    const nexusWs = getTenantScopedWorkspace("tenant-nexus", "ind-rohan");
    const aeroWs = getTenantScopedWorkspace("tenant-aeroforge", "ind-ananya");
    const apexWs = getTenantScopedWorkspace("tenant-apex", "adm-kavita");
    const studentWs = getTenantScopedWorkspace("tenant-apex", "stu-aarav");

    expect(nexusWs.hirerNotes.length).toBeGreaterThan(0);
    expect(
      nexusWs.hirerNotes.every((n) => n.industryTenantId === "tenant-nexus")
    ).toBe(true);
    expect(
      aeroWs.hirerNotes.every((n) => n.industryTenantId === "tenant-aeroforge")
    ).toBe(true);
    expect(
      aeroWs.hirerNotes.some((n) => n.industryTenantId === "tenant-nexus")
    ).toBe(false);

    // College admins & students must NEVER see any industry private hirer notes
    expect(apexWs.hirerNotes).toHaveLength(0);
    expect(studentWs.hirerNotes).toHaveLength(0);
    expect(studentWs.industryTargets).toHaveLength(0);
  });
});
