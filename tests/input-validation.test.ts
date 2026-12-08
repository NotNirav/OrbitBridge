import { describe, it, expect } from "vitest";
import { parseJsonBody } from "@/lib/http/parse-json";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { analyzeInventoryPortfolio } from "@/lib/engines/inventory-forecast";
import { detectScheduleConflicts } from "@/lib/engines/scheduler";
import { evaluateEligibility } from "@/lib/engines/eligibility";
import { verifyAuditChain } from "@/lib/engines/audit-chain";
import type { EligibilityRuleVersion, InventoryAsset, Profile } from "@/lib/engines/types";

describe("Invalid Inputs, Malformed JSON & Security Edge Cases", () => {
  it("returns HTTP 400 on malformed JSON bodies instead of throwing", async () => {
    const req = new Request("http://localhost/api/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not-valid-json",
    });
    const parsed = await parseJsonBody(req);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) {
      expect(parsed.response.status).toBe(400);
      const payload = await parsed.response.json();
      expect(payload.error).toMatch(/Malformed JSON/i);
    }
  });

  it("rejects null or primitive JSON bodies with HTTP 400", async () => {
    const req = new Request("http://localhost/api/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "null",
    });
    const parsed = await parseJsonBody(req);
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) {
      expect(parsed.response.status).toBe(400);
    }
  });

  it("parses valid JSON object bodies cleanly", async () => {
    const req = new Request("http://localhost/api/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "verify", count: 3 }),
    });
    const parsed = await parseJsonBody(req);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data).toEqual({ action: "verify", count: 3 });
    }
  });

  it("enforces sliding-window rate limits and blocks bursts", () => {
    const key = `test-rate-limit-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000)).toEqual({ allowed: true, remaining: 1 });
    expect(checkRateLimit(key, 2, 60_000)).toEqual({ allowed: true, remaining: 0 });
    expect(checkRateLimit(key, 2, 60_000)).toEqual({ allowed: false, remaining: 0 });
  });

  it("guards against zero or negative burn rates in inventory forecasting without NaN/Infinity", () => {
    const zeroBurnAsset: InventoryAsset = {
      id: "inv-zero",
      tenantId: "tenant-nexus",
      sku: "NX-ZERO-BURN",
      name: "Spare Calibration Unit",
      category: "Robotics Hardware",
      currentStock: 10,
      reorderPoint: 5,
      dailyBurnRate: 0,
      leadTimeDays: 4,
      expectedLeadTimeDays: 4,
      unitCostInr: 12000,
      supplier: "Test Supplier",
      status: "healthy",
    };

    const result = analyzeInventoryPortfolio([zeroBurnAsset]);
    expect(Number.isFinite(result.forecasts[0].daysToStockout)).toBe(true);
    expect(result.forecasts[0].daysToStockout).toBeGreaterThan(0);
  });

  it("handles missing optional student metrics gracefully during eligibility evaluation", () => {
    const incompleteStudent: Profile = {
      id: "stu-incomplete",
      tenantId: "tenant-apex",
      role: "student",
      fullName: "Incomplete Profile",
      email: "incomplete@apex.edu",
      handle: "incomplete-profile",
      isMinor: false,
      isPublicPassport: false,
    };

    const rule: EligibilityRuleVersion = {
      id: "rv-edge",
      driveId: "drv-edge",
      version: "v1.0",
      publishedBy: "Admin",
      publishedAt: new Date().toISOString(),
      predicates: [
        { id: "p1", field: "cgpa", operator: ">=", value: 7.0, label: "CGPA >= 7.0" },
        { id: "p2", field: "backlogs", operator: "<=", value: 0, label: "Backlogs <= 0" },
      ],
    };

    const decision = evaluateEligibility(incompleteStudent, [], rule);
    expect(decision.eligible).toBe(false);
    expect(decision.predicateResults[0].reasonCode).toBe("FAIL_CGPA_BELOW_CUTOFF");
  });

  it("throws a clear validation error on inverted time ranges in schedule conflict detection", () => {
    expect(() =>
      detectScheduleConflicts(
        {
          resourceId: "res-aud",
          startTime: "2026-12-10T14:00:00Z",
          endTime: "2026-12-10T12:00:00Z",
        },
        []
      )
    ).toThrow(/Invalid time range/i);
  });

  it("validates empty audit chains cleanly without throwing", () => {
    const res = verifyAuditChain([]);
    expect(res.valid).toBe(true);
    expect(res.totalEntries).toBe(0);
  });
});
