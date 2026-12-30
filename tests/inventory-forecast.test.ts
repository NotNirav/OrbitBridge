import { describe, it, expect } from "vitest";
import { analyzeInventoryPortfolio } from "@/lib/engines/inventory-forecast";
import { createInitialSeedState } from "@/lib/data/seed-data";

describe("Industry Inventory Forecast & Anomaly Engine", () => {
  it("flags critical stockouts before lead time and generates reorder + micro-bounty recommendations", () => {
    const seed = createInitialSeedState();
    const nexusAssets = seed.inventoryAssets.filter(
      (i) => i.tenantId === "tenant-nexus"
    );
    const analysis = analyzeInventoryPortfolio(nexusAssets);

    expect(analysis.criticalCount).toBeGreaterThanOrEqual(1);
    const gpuForecast = analysis.forecasts.find(
      (f) => f.asset.sku === "NX-GPU-H100-NODE"
    )!;
    expect(gpuForecast.severity).toBe("critical");
    expect(gpuForecast.anomalyDetected).toBe(true);
    expect(gpuForecast.recommendedOrderQty).toBeGreaterThan(0);
    expect(
      analysis.recommendations.some((r) => r.suggestedAction === "launch_bounty")
    ).toBe(true);
  });
});
