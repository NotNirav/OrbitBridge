import type { InventoryAsset } from "./types";

export interface InventoryAssetForecast {
  asset: InventoryAsset;
  daysToStockout: number;
  leadTimeAnomalyDays: number;
  anomalyDetected: boolean;
  recommendedOrderQty: number;
  estimatedOrderCostInr: number;
  severity: "critical" | "warning" | "healthy";
  plainLanguageAlert: string;
}

export interface InventoryIntelligenceSummary {
  forecasts: InventoryAssetForecast[];
  criticalCount: number;
  warningCount: number;
  recommendations: Array<{
    id: string;
    title: string;
    reasonCode: string;
    detail: string;
    suggestedAction: "reorder_po" | "launch_bounty";
    assetId?: string;
  }>;
}

export function analyzeInventoryPortfolio(
  assets: InventoryAsset[]
): InventoryIntelligenceSummary {
  const forecasts: InventoryAssetForecast[] = assets.map((asset) => {
    const burn = Math.max(0.1, asset.dailyBurnRate);
    const daysToStockout = Number((asset.currentStock / burn).toFixed(1));
    const leadTimeAnomalyDays =
      asset.leadTimeDays - asset.expectedLeadTimeDays;
    const anomalyDetected = leadTimeAnomalyDays >= 3;
    const severity: InventoryAssetForecast["severity"] =
      daysToStockout <= asset.leadTimeDays || asset.currentStock <= asset.reorderPoint * 0.75
        ? "critical"
        : asset.currentStock <= asset.reorderPoint || anomalyDetected
          ? "warning"
          : "healthy";

    const targetDaysCover = asset.leadTimeDays + 14;
    const recommendedOrderQty = Math.max(
      0,
      Math.ceil(targetDaysCover * burn - asset.currentStock)
    );
    const estimatedOrderCostInr = recommendedOrderQty * asset.unitCostInr;

    const plainLanguageAlert =
      severity === "critical"
        ? `${asset.sku} (${asset.name}) will stock out in ${daysToStockout} days while supplier lead time is ${asset.leadTimeDays} days.${anomalyDetected ? ` Supplier delay +${leadTimeAnomalyDays}d anomaly.` : ""}`
        : severity === "warning"
          ? `${asset.sku} is near reorder point (${asset.currentStock}/${asset.reorderPoint} units, ${daysToStockout}d buffer).`
          : `${asset.sku} healthy with ${daysToStockout} days of runway.`;

    return {
      asset,
      daysToStockout,
      leadTimeAnomalyDays,
      anomalyDetected,
      recommendedOrderQty,
      estimatedOrderCostInr,
      severity,
      plainLanguageAlert,
    };
  });

  const critical = forecasts.filter((f) => f.severity === "critical");
  const warning = forecasts.filter((f) => f.severity === "warning");

  const recommendations: InventoryIntelligenceSummary["recommendations"] = [];
  critical.forEach((f) => {
    recommendations.push({
      id: `rec-po-${f.asset.id}`,
      title: `Trigger Reorder PO for ${f.asset.name} (${f.recommendedOrderQty} units)`,
      reasonCode: "STOCKOUT_BEFORE_LEAD_TIME",
      detail: f.plainLanguageAlert,
      suggestedAction: "reorder_po",
      assetId: f.asset.id,
    });
  });

  if (critical.length > 0 || warning.length > 0) {
    recommendations.push({
      id: "rec-bounty-ops",
      title: "Convert Supply/Ops Bottleneck into a Campus Micro-Bounty",
      reasonCode: "OPS_OPTIMIZATION_SPRINT",
      detail:
        "Launch a scoped Campus Micro-Bounty to build an automated buffer-stock forecasting model or fixture optimization.",
      suggestedAction: "launch_bounty",
    });
  }

  return {
    forecasts,
    criticalCount: critical.length,
    warningCount: warning.length,
    recommendations,
  };
}
