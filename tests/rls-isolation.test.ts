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
});
