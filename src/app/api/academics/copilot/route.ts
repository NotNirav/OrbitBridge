import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { runStudyCopilot } from "@/lib/integrations/gemini";
import { checkRateLimit } from "@/lib/security/rate-limit";

const CopilotSchema = z.object({
  courseCode: z.string().min(2),
  notesText: z.string().min(10),
});

export async function POST(request: Request) {
  try {
    const session = await getActiveSession();
    const rl = checkRateLimit(`copilot:${session.profile.id}`, 20, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded" }, { status: 429 });
    }

    const body = await request.json();
    const parsed = CopilotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Provide courseCode and notesText (min 10 chars)" },
        { status: 400 }
      );
    }

    const result = await runStudyCopilot(parsed.data);
    return NextResponse.json({ ok: true, ...result });
  } catch {
    return NextResponse.json({ error: "Copilot failed" }, { status: 500 });
  }
}
