import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { dispatchRecruiterOutreach } from "@/lib/integrations/outreach";

const OutreachSchema = z.object({
  title: z.string().min(3),
  recipientCompany: z.string().min(2),
  recipientEmail: z.string().email(),
  subject: z.string().min(4),
  body: z.string().min(10),
});

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await request.json();
  const parsed = OutreachSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid outreach fields" }, { status: 400 });
  }

  const campaign = await dispatchRecruiterOutreach({
    tenantId: session.tenant.id,
    ...parsed.data,
  });

  const store = getStore();
  store.outreachCampaigns.unshift(campaign);

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "RECRUITER_OUTREACH_DISPATCHED",
    entityType: "outreach_campaigns",
    entityId: campaign.id,
    payload: { company: campaign.recipientCompany, mode: campaign.deliveryMode },
  });

  return NextResponse.json({ ok: true, campaign });
}
