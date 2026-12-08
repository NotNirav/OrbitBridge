import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { triageHelpdeskTicketDeterministic } from "@/lib/integrations/gemini";
import { parseJsonBody } from "@/lib/http/parse-json";

const CreateTicketSchema = z.object({
  title: z.string().min(4),
  description: z.string().min(8),
});

const UpdateTicketSchema = z.object({
  ticketId: z.string().min(1),
  status: z.enum(["open", "in_progress", "resolved"]),
});

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = CreateTicketSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid ticket payload" }, { status: 400 });
  }

  const triage = triageHelpdeskTicketDeterministic(parsed.data);
  const store = getStore();
  const ticket = {
    id: `tkt-${Date.now()}`,
    tenantId: session.tenant.id,
    requesterId: session.profile.id,
    requesterName: session.profile.fullName,
    title: parsed.data.title,
    description: parsed.data.description,
    category: triage.category,
    priority: triage.priority,
    aiTriageSummary: triage.aiTriageSummary,
    slaHours: triage.slaHours,
    status: "open" as const,
    createdAt: new Date().toISOString(),
  };
  store.helpdeskTickets.unshift(ticket);

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "HELPDESK_TICKET_TRIAGED",
    entityType: "helpdesk_tickets",
    entityId: ticket.id,
    payload: { category: ticket.category, priority: ticket.priority, slaHours: ticket.slaHours },
  });

  return NextResponse.json({ ok: true, ticket });
}

export async function PATCH(request: Request) {
  const session = await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = UpdateTicketSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid ticket update" }, { status: 400 });
  }

  const store = getStore();
  const ticket = store.helpdeskTickets.find(
    (t) => t.id === parsed.data.ticketId && t.tenantId === session.tenant.id
  );
  if (!ticket) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }
  ticket.status = parsed.data.status;

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "HELPDESK_TICKET_UPDATED",
    entityType: "helpdesk_tickets",
    entityId: ticket.id,
    payload: { status: ticket.status },
  });

  return NextResponse.json({ ok: true, ticket });
}
