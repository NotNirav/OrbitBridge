import { NextResponse } from "next/server";
import { getActiveSession } from "@/lib/auth/session";
import { getStore, recordAuditEvent } from "@/lib/data/store";
import {
  buildNaacNirfWorkbookBuffer,
  computeNaacNirfMetrics,
} from "@/lib/engines/accreditation-export";

export async function GET() {
  const session = await getActiveSession();
  const store = getStore();
  const collegeTenant =
    session.tenant.type === "college"
      ? session.tenant
      : store.tenants.find((t) => t.id === "tenant-apex")!;

  const students = store.profiles.filter(
    (p) => p.tenantId === collegeTenant.id && p.role === "student"
  );
  const studentSkills = store.studentSkills.filter(
    (s) => s.tenantId === collegeTenant.id
  );
  const drives = store.drives.filter(
    (d) => d.collegeTenantId === collegeTenant.id
  );
  const applications = store.driveApplications.filter(
    (a) => a.tenantId === collegeTenant.id
  );

  const report = computeNaacNirfMetrics({
    tenant: collegeTenant,
    students,
    studentSkills,
    drives,
    applications,
  });

  const xlsxBytes = buildNaacNirfWorkbookBuffer(report, students, studentSkills);

  recordAuditEvent({
    tenantId: collegeTenant.id,
    actorId: session.profile.id,
    actorRole: session.profile.role,
    action: "NAAC_NIRF_XLSX_EXPORTED",
    entityType: "governance_reports",
    entityId: collegeTenant.slug,
    payload: { totalStudents: report.totalStudents },
  });

  return new NextResponse(Buffer.from(xlsxBytes), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="OrbitBridge-${collegeTenant.slug}-NAAC-NIRF.xlsx"`,
    },
  });
}
