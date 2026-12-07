import { describe, it, expect } from "vitest";
import { appendAuditEntry, verifyAuditChain } from "@/lib/engines/audit-chain";
import type { AuditLogEntry } from "@/lib/engines/types";

describe("Tamper-Evident SHA-256 Audit Chain Engine", () => {
  it("verifies an untampered chain and detects single-character payload tampering", () => {
    const chain: AuditLogEntry[] = [];
    chain.push(
      appendAuditEntry(chain, {
        tenantId: "tenant-apex",
        actorId: "stu-aarav",
        actorRole: "student",
        action: "SKILL_VERIFIED",
        entityType: "student_skills",
        entityId: "ss-1",
        payload: { score: 91 },
        createdAt: "2026-12-01T10:00:00.000Z",
      })
    );
    chain.push(
      appendAuditEntry(chain, {
        tenantId: "tenant-apex",
        actorId: "adm-kavita",
        actorRole: "tp_officer",
        action: "AGENT_PROPOSAL_APPROVED",
        entityType: "agent_proposals",
        entityId: "ag-1",
        payload: { note: "Approved after review" },
        createdAt: "2026-12-01T11:00:00.000Z",
      })
    );

    const ok = verifyAuditChain(chain);
    expect(ok.valid).toBe(true);
    expect(ok.totalEntries).toBe(2);

    // Tamper 1 character in entry #1 payload
    const tampered = structuredClone(chain);
    tampered[0].payload = { score: 92 };
    const checkTampered = verifyAuditChain(tampered);
    expect(checkTampered.valid).toBe(false);
    expect(checkTampered.brokenAtSeq).toBe(1);
    expect(checkTampered.reason).toContain("tampering");
  });
});
