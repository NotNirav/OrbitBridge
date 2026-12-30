import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { analyzeInventoryPortfolio } from "@/lib/engines/inventory-forecast";
import { parseJsonBody } from "@/lib/http/parse-json";

const InventoryActionSchema = z.object({
  action: z.enum(["reorder_po", "convert_to_bounty"]),
  assetId: z.string().min(1),
});

export async function GET() {
  const session = await getActiveSession();
  const store = getStore();
  const assets = store.inventoryAssets.filter(
    (a) => a.tenantId === session.tenant.id
  );
  const analysis = analyzeInventoryPortfolio(assets);
  return NextResponse.json({ ok: true, analysis });
}

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = InventoryActionSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid inventory action" }, { status: 400 });
  }

  const store = getStore();
  const asset = store.inventoryAssets.find(
    (a) => a.id === parsed.data.assetId && a.tenantId === session.tenant.id
  );
  if (!asset) {
    return NextResponse.json({ error: "Asset not found in tenant" }, { status: 404 });
  }

  if (parsed.data.action === "reorder_po") {
    asset.status = "reordered";
    asset.currentStock += Math.max(10, asset.reorderPoint);

    recordAuditEvent({
      tenantId: session.tenant.id,
      actorId: session.profile.id,
      actorRole: session.profile.role,
      action: "INVENTORY_REORDER_PO_TRIGGERED",
      entityType: "inventory_assets",
      entityId: asset.id,
      payload: { sku: asset.sku, newStock: asset.currentStock },
    });

    return NextResponse.json({ ok: true, asset, message: `Reorder PO issued for ${asset.sku}.` });
  }

  // Convert Operational Bottleneck directly into a Campus Micro-Bounty
  const bounty = {
    id: `bnt-ops-${Date.now()}`,
    industryTenantId: session.tenant.id,
    industryName: session.tenant.name,
    title: `Ops Sprint: Buffer-Stock & Lead-Time Optimizer for ${asset.sku}`,
    domain: "Business" as const,
    problemBrief: `${asset.name} (${asset.sku}) experiences supplier lead-time spikes (${asset.leadTimeDays}d vs ${asset.expectedLeadTimeDays}d expected). Build an automated reorder & demand-smoothing model.`,
    rubricCriteria: ["Stockout risk reduction >= 30%", "Lead-time anomaly alerting", "Reproducible test cases"],
    rewardInr: 15000,
    skillId: "sk-scm",
    skillName: "Supply Chain & Inventory Forecasting",
    status: "open" as const,
    createdAt: new Date().toISOString(),
  };
  store.bounties.unshift(bounty);

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "OPS_BOTTLENECK_CONVERTED_TO_BOUNTY",
    entityType: "industry_bounties",
    entityId: bounty.id,
    payload: { sourceSku: asset.sku, bountyTitle: bounty.title },
  });

  return NextResponse.json({
    ok: true,
    bounty,
    message: `Converted ${asset.sku} bottleneck into Campus Micro-Bounty!`,
  });
}
