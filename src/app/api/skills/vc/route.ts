import { NextResponse } from "next/server";
import { getActiveSession } from "@/lib/auth/session";
import { getStore } from "@/lib/data/store";
import { buildW3CVerifiableCredential } from "@/lib/engines/skill-graph";

export async function GET() {
  const session = await getActiveSession();
  const store = getStore();
  const skills = store.studentSkills.filter(
    (s) => s.studentId === session.profile.id
  );
  const evidences = store.skillEvidence.filter(
    (e) => e.studentId === session.profile.id
  );

  const vc = buildW3CVerifiableCredential({
    studentId: session.profile.id,
    fullName: session.profile.fullName,
    handle: session.profile.handle,
    tenantName: session.tenant.name,
    skills,
    evidences,
    taxonomy: store.skillTaxonomy,
  });

  return NextResponse.json(vc);
}
