import { NextResponse } from "next/server";
import { z } from "zod";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import { verifyAuditChain } from "@/lib/engines/audit-chain";
import { verifyTenantRlsIsolation } from "@/lib/engines/rls-simulator";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

async function checkLiveSupabaseHealth() {
  if (!isSupabaseConfigured()) {
    return {
      connected: false,
      provider: "In-Memory Runtime Store",
      tenantCount: 0,
      auditRowCount: 0,
    };
  }
  try {
    const admin = createSupabaseAdminClient();
    if (!admin) {
      return {
        connected: false,
        provider: "Supabase (Anon Only)",
        tenantCount: 0,
        auditRowCount: 0,
      };
    }
    const [tenantsRes, auditRes] = await Promise.all([
      admin.from("tenants").select("id", { count: "exact", head: true }),
      admin.from("audit_log").select("id", { count: "exact", head: true }),
    ]);
    return {
      connected: !tenantsRes.error && !auditRes.error,
      provider: "Supabase PostgreSQL 17 (RLS Active)",
      tenantCount: tenantsRes.count ?? 0,
      auditRowCount: auditRes.count ?? 0,
    };
  } catch {
    return {
      connected: false,
      provider: "Supabase PostgreSQL (Unreachable)",
      tenantCount: 0,
      auditRowCount: 0,
    };
  }
}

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
  const liveDatabase = await checkLiveSupabaseHealth();

  return NextResponse.json({
    ok: hashChain.valid && rlsIsolation.passed,
    checkedAt: new Date().toISOString(),
    actor: session.profile.fullName,
    hashChain,
    rlsIsolation,
    liveDatabase,
  });
}

const AuditCheckSchema = z.object({
  simulateTamper: z.boolean().optional().default(false),
});

export async function POST(request: Request) {
  const session = await getActiveSession();
  const store = getStore();
  let simulateTamper = false;
  const rawText = await request.text();
  if (rawText.trim().length > 0) {
    let rawJson: unknown;
    try {
      rawJson = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { error: "Malformed JSON in request body." },
        { status: 400 }
      );
    }
    const parsed = AuditCheckSchema.safeParse(rawJson);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid audit-check parameters", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    simulateTamper = parsed.data.simulateTamper;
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
  const liveDatabase = await checkLiveSupabaseHealth();

  return NextResponse.json({
    ok: hashChain.valid && rlsIsolation.passed,
    simulatedTamper: false,
    checkedAt: new Date().toISOString(),
    hashChain,
    rlsIsolation,
    liveDatabase,
  });
}
