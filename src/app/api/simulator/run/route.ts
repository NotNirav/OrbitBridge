import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore } from "@/lib/data/store";
import { runWhatIfFairnessSimulation } from "@/lib/engines/fairness-simulator";

const SimSchema = z.object({
  minCgpa: z.number().min(0).max(10),
  maxBacklogs: z.number().min(0).max(10),
  requireVerifiedSkill: z.boolean(),
  requiredSkillId: z.string().min(1),
  simulateTwoWeekBootcampLiftPct: z.number().min(0).max(100),
});

export async function POST(request: Request) {
  const session = await getActiveSession();
  const body = await request.json();
  const parsed = SimSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid simulation parameters" }, { status: 400 });
  }

  const store = getStore();
  const tenantStudents = store.profiles.filter(
    (p) => p.tenantId === session.tenant.id && p.role === "student"
  );
  const tenantSkills = store.studentSkills.filter(
    (s) => s.tenantId === session.tenant.id
  );

  const result = runWhatIfFairnessSimulation(
    tenantStudents,
    tenantSkills,
    parsed.data
  );

  return NextResponse.json({ ok: true, result });
}
