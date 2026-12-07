import { NextResponse } from "next/server";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { verifyAuditChain } from "@/lib/engines/audit-chain";
import { verifyTenantRlsIsolation } from "@/lib/engines/rls-simulator";

export async function GET() {
  const session = await getActiveSession();
  const store = getStore();
  const hashChain = verifyAuditChain(store.auditLog);
  const rlsIsolation = verifyTenantRlsIsolation({
    tenantAId: "tenant-apex",
    tenantBId: "tenant-horizon",
    allProfiles: store.profiles,
    allStudentSkills: store.studentSkills,
  });

  return NextResponse.json({
    ok: hashChain.valid && rlsIsolation.passed,
    checkedAt: new Date().toISOString(),
    actor: session.profile.fullName,
    hashChain,
    rlsIsolation,
  });
}

export async function POST(request: Request) {
  const session = await getActiveSession();
  const store = getStore();
  let simulateTamper = false;
  try {
    const body = await request.json();
    simulateTamper = Boolean(body?.simulateTamper);
  } catch {
    simulateTamper = false;
  }

  const rlsIsolation = verifyTenantRlsIsolation({
    tenantAId: "tenant-apex",
    tenantBId: "tenant-horizon",
    allProfiles: store.profiles,
    allStudentSkills: store.studentSkills,
  });

  if (simulateTamper && store.auditLog.length > 0) {
    const clone = structuredClone(store.auditLog);
    clone[0].payload = { ...clone[0].payload, tamperedField: "UNAUTHORIZED_EDIT" };
    const tamperedCheck = verifyAuditChain(clone);
    return NextResponse.json({
      ok: false,
      simulatedTamper: true,
      hashChain: tamperedCheck,
      rlsIsolation,
    });
  }

  recordAuditEvent({
    tenantId: session.tenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "GOVERNANCE_SECURITY_AUDIT_EXECUTED",
    entityType: "audit_log",
    entityId: "chain-head",
    payload: { rlsPassed: rlsIsolation.passed },
  });

  const hashChain = verifyAuditChain(store.auditLog);
  return NextResponse.json({
    ok: hashChain.valid && rlsIsolation.passed,
    simulatedTamper: false,
    checkedAt: new Date().toISOString(),
    hashChain,
    rlsIsolation,
  });
}
