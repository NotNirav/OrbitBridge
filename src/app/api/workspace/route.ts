import { NextResponse } from "next/server";
import { getActiveSession } from "@/lib/auth/session";
import { getTenantScopedWorkspace } from "@/lib/data/store";
import { DEMO_PERSONAS } from "@/lib/data/seed-data";

export async function GET() {
  const session = await getActiveSession();
  const workspace = getTenantScopedWorkspace(
    session.tenant.id,
    session.profile.id
  );
  return NextResponse.json({
    session,
    personas: DEMO_PERSONAS,
    workspace,
  });
}
