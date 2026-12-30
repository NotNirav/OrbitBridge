import { NextResponse } from "next/server";
import { getActiveSession } from "@/lib/auth/session";
import { DEMO_PERSONAS } from "@/lib/data/seed-data";

export async function GET() {
  const session = await getActiveSession();
  return NextResponse.json({
    session,
    personas: DEMO_PERSONAS,
  });
}
