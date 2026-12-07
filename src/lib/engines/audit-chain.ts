import crypto from "crypto";
import type { AuditLogEntry } from "./types";

export const GENESIS_HASH =
  "0000000000000000000000000000000000000000000000000000000000000000";

export function canonicalizeJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalizeJson(item)).join(",")}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys
    .map((k) => `${JSON.stringify(k)}:${canonicalizeJson(obj[k])}`)
    .join(",")}}`;
}

export function computeEntryHash(
  prevHash: string,
  entryCore: Omit<AuditLogEntry, "entryHash">
): string {
  const canonical = canonicalizeJson({
    id: entryCore.id,
    seq: entryCore.seq,
    tenantId: entryCore.tenantId,
    actorId: entryCore.actorId,
    actorRole: entryCore.actorRole,
    action: entryCore.action,
    entityType: entryCore.entityType,
    entityId: entryCore.entityId,
    payload: entryCore.payload,
    prevHash,
    createdAt: entryCore.createdAt,
  });
  return crypto
    .createHash("sha256")
    .update(`${prevHash}:${canonical}`)
    .digest("hex");
}

export function appendAuditEntry(
  existingChain: AuditLogEntry[],
  input: {
    id?: string;
    tenantId: string;
    actorId: string;
    actorRole: string;
    action: string;
    entityType: string;
    entityId: string;
    payload: Record<string, unknown>;
    createdAt?: string;
  }
): AuditLogEntry {
  const last = existingChain[existingChain.length - 1];
  const seq = last ? last.seq + 1 : 1;
  const prevHash = last ? last.entryHash : GENESIS_HASH;
  const createdAt = input.createdAt ?? new Date().toISOString();
  const core: Omit<AuditLogEntry, "entryHash"> = {
    id: input.id ?? `aud-${seq}-${crypto.randomBytes(3).toString("hex")}`,
    seq,
    tenantId: input.tenantId,
    actorId: input.actorId,
    actorRole: input.actorRole,
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId,
    payload: input.payload,
    prevHash,
    createdAt,
  };
  const entryHash = computeEntryHash(prevHash, core);
  return { ...core, entryHash };
}

export interface AuditChainVerificationResult {
  valid: boolean;
  totalEntries: number;
  brokenAtSeq: number | null;
  reason: string;
}

export function verifyAuditChain(
  chain: AuditLogEntry[]
): AuditChainVerificationResult {
  if (chain.length === 0) {
    return {
      valid: true,
      totalEntries: 0,
      brokenAtSeq: null,
      reason: "Chain is empty and intact.",
    };
  }

  for (let i = 0; i < chain.length; i++) {
    const current = chain[i];
    const expectedPrev = i === 0 ? GENESIS_HASH : chain[i - 1].entryHash;
    if (current.prevHash !== expectedPrev) {
      return {
        valid: false,
        totalEntries: chain.length,
        brokenAtSeq: current.seq,
        reason: `Broken prevHash link at seq ${current.seq}: expected ${expectedPrev.slice(0, 12)}..., got ${current.prevHash.slice(0, 12)}...`,
      };
    }
    const { entryHash, ...core } = current;
    const recomputed = computeEntryHash(expectedPrev, core);
    if (recomputed !== entryHash) {
      return {
        valid: false,
        totalEntries: chain.length,
        brokenAtSeq: current.seq,
        reason: `Payload or hash tampering detected at seq ${current.seq} (${current.action}).`,
      };
    }
  }

  return {
    valid: true,
    totalEntries: chain.length,
    brokenAtSeq: null,
    reason: `All ${chain.length} SHA-256 hash-chained audit entries verified cleanly.`,
  };
}
