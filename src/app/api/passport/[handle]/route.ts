import { NextResponse } from "next/server";
import { getStore } from "@/lib/data/store";
import { buildW3CVerifiableCredential } from "@/lib/engines/skill-graph";
import { verifyAuditChain } from "@/lib/engines/audit-chain";

export async function GET(
  _request: Request,
  context: { params: Promise<{ handle: string }> }
) {
  const { handle } = await context.params;
  const store = getStore();
  const profile = store.profiles.find(
    (p) => p.handle === handle && p.role === "student"
  );

  if (!profile) {
    return NextResponse.json({ error: "Passport not found" }, { status: 404 });
  }

  const passportConsent = store.consentRecords.find(
    (c) =>
      c.studentId === profile.id && c.purposeKey === "public_skill_passport"
  );
  const isPublic = passportConsent ? passportConsent.granted : profile.isPublicPassport !== false;

  if (!isPublic) {
    return NextResponse.json(
      { error: "Student has set this Skill Passport to private under DPDP controls." },
      { status: 403 }
    );
  }

  const tenant = store.tenants.find((t) => t.id === profile.tenantId)!;
  const skills = store.studentSkills.filter((s) => s.studentId === profile.id);
  const evidences = store.skillEvidence.filter((e) => e.studentId === profile.id);
  const defenseSessions = store.codeDefenseSessions.filter(
    (d) => d.studentId === profile.id
  );
  const bountyWins = store.bountySubmissions.filter(
    (b) =>
      b.studentId === profile.id &&
      (b.status === "verified_awarded" || b.status === "fast_tracked")
  );
  const vc = buildW3CVerifiableCredential({
    studentId: profile.id,
    fullName: profile.fullName,
    handle: profile.handle,
    tenantName: tenant.name,
    skills,
    evidences,
    taxonomy: store.skillTaxonomy,
  });
  const auditHealth = verifyAuditChain(store.auditLog);

  return NextResponse.json({
    ok: true,
    profile,
    tenant,
    skills,
    evidences,
    defenseSessions,
    bountyWins,
    verifiableCredential: vc,
    auditChainValid: auditHealth.valid,
  });
}
