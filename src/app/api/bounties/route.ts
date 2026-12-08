import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { parseJsonBody } from "@/lib/http/parse-json";

const CreateBountySchema = z.object({
  title: z.string().min(4),
  domain: z.enum(["CS", "ECE", "Mechanical", "Biotech", "Business", "Data"]),
  problemBrief: z.string().min(10),
  rubricCriteria: z.array(z.string().min(2)).min(1),
  rewardInr: z.number().min(1000),
  skillId: z.string().min(1),
});

export async function GET() {
  const store = getStore();
  return NextResponse.json({ bounties: store.bounties });
}

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = CreateBountySchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid bounty fields", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const store = getStore();
  const tax = store.skillTaxonomy.find((t) => t.id === parsed.data.skillId);
  if (!tax) {
    return NextResponse.json({ error: "Unknown skillId" }, { status: 404 });
  }

  const bounty = {
    id: `bnt-${Date.now()}`,
    industryTenantId: session.tenant.id,
    industryName: session.tenant.name,
    title: parsed.data.title,
    domain: parsed.data.domain,
    problemBrief: parsed.data.problemBrief,
    rubricCriteria: parsed.data.rubricCriteria,
    rewardInr: parsed.data.rewardInr,
    skillId: tax.id,
    skillName: tax.name,
    fastTrackDriveId: store.drives.find((d) => d.industryTenantId === session.tenant.id)?.id,
    status: "open" as const,
    createdAt: new Date().toISOString(),
  };
  store.bounties.unshift(bounty);

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "INDUSTRY_BOUNTY_PUBLISHED",
    entityType: "industry_bounties",
    entityId: bounty.id,
    payload: { title: bounty.title, skillId: bounty.skillId, rewardInr: bounty.rewardInr },
  });

  return NextResponse.json({ ok: true, bounty });
}
