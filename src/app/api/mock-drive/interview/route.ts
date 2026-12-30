import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { evaluateMockInterviewAnswer } from "@/lib/integrations/gemini";
import { parseJsonBody } from "@/lib/http/parse-json";

const InterviewTurnSchema = z.object({
  targetRole: z.string().min(2),
  question: z.string().min(4),
  answer: z.string().min(3),
});

export async function POST(request: Request) {
  await getActiveSession();
  const body = await parseJsonBody(request);
  if (!body.ok) return body.response;
  const parsed = InterviewTurnSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid interview turn" }, { status: 400 });
  }

  const result = await evaluateMockInterviewAnswer(parsed.data);
  return NextResponse.json({ ok: true, ...result });
}
