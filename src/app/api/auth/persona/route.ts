import { NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_PERSONAS } from "@/lib/data/seed-data";
import { recordAuditEvent } from "@/lib/data/store";
import { PERSONA_COOKIE_NAME } from "@/lib/auth/session";

const PersonaSwitchSchema = z.object({
  personaId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = PersonaSwitchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid personaId", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const persona = DEMO_PERSONAS.find((p) => p.id === parsed.data.personaId);
    if (!persona) {
      return NextResponse.json(
        { error: "Unknown demo persona" },
        { status: 404 }
      );
    }

    recordAuditEvent({
      tenantId: persona.tenantId,
      actorId: persona.profileId,
      actorRole: persona.role,
      action: "PERSONA_SWITCHED",
      entityType: "session",
      entityId: persona.id,
      payload: { label: persona.label },
    });

    const response = NextResponse.json({
      ok: true,
      persona,
    });
    response.cookies.set(PERSONA_COOKIE_NAME, persona.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
